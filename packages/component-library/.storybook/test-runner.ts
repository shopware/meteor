import type { TestRunnerConfig } from "@storybook/test-runner";
import { toMatchImageSnapshot } from "jest-image-snapshot";
import path from "node:path";

const customSnapshotsDir = path.resolve(path.join(__dirname, "..", "/__snapshots__"));
const customReceivedDir = path.resolve(path.join(__dirname, "..", "/__snapshots__/__received__"));

export default {
  setup() {
    expect.extend({ toMatchImageSnapshot });
  },
  async preRender(page, context) {
    await page.setViewportSize({ width: 850, height: 650 });

    // use bigger viewport for data-table, toasts and the navigation
    if (
      context.id.startsWith("components-data-table-interaction-tests") ||
      context.id.startsWith("components-entity-data-table-interaction-tests") ||
      context.id.startsWith("components-toast-interaction-tests") ||
      context.id.startsWith("components-navigation-interaction-tests")
    ) {
      await page.setViewportSize({ width: 1600, height: 900 });
    }

    // use smaller viewport to test wrapping of multi select
    if (
      context.id ===
        "components-select-interaction-tests--visual-test-ensure-correct-multi-selection-wrapping" ||
      context.id === "components-select-interaction-tests--visual-test-multi-select-small-wrapping"
    ) {
      await page.setViewportSize({ width: 500, height: 650 });
    }
  },
  async postRender(page, context) {
    // Render screenshots only for interaction tests with Visual Test name
    if (!context.id.includes("-interaction-tests--") || !context.name.startsWith("Visual Test")) {
      return;
    }

    const pressedCard =
      context.id === "components-radio-group-interaction-tests--visual-test-pressed-card-item";
    const hoveredCard =
      context.id === "components-radio-group-interaction-tests--visual-test-hovered-card-item";
    const focusedCard =
      context.id ===
        "components-radio-group-interaction-tests--visual-test-focused-selected-card-item" ||
      context.id ===
        "components-radio-group-interaction-tests--visual-test-focused-unselected-card-item";

    // Native pointer input activates CSS states that userEvent cannot simulate.
    if (pressedCard || hoveredCard) {
      await page.getByText("Express delivery", { exact: true }).hover();
    }

    if (pressedCard) {
      await page.mouse.down();
    }

    if (focusedCard) {
      // Restore keyboard modality after native pointer tests so :focus-visible applies.
      await page.keyboard.press("Tab");
      await page.getByRole("radio", { name: "Standard delivery", exact: true }).focus();
    }

    // Disabling animations would cancel the scroll-driven fade of the scroll area
    const keepAnimations = context.id.startsWith("components-scroll-area-interaction-tests");

    const takeScreenshot = () =>
      page.screenshot({ animations: keepAnimations ? "allow" : "disabled" });

    // The page holds still when two screenshots in a row are the same
    let image = await takeScreenshot();
    for (let attempt = 0; attempt < 20; attempt++) {
      const previousImage = image;
      await page.waitForTimeout(300);
      image = await takeScreenshot();
      if (image.equals(previousImage)) break;
    }

    if (pressedCard) {
      await page.mouse.up();
    }

    if (pressedCard || hoveredCard) {
      await page.mouse.move(0, 0);
    }

    if (focusedCard) {
      await page.mouse.click(0, 0);
    }

    expect(image).toMatchImageSnapshot({
      comparisonMethod: "ssim",
      customDiffConfig: { ssim: "fast" },
      failureThreshold: 10,
      failureThresholdType: "pixel",
      customSnapshotsDir,
      blur: 0,
      customSnapshotIdentifier: context.id + "-snap",
      storeReceivedOnFailure: true,
      customReceivedDir: customReceivedDir,
    });
  },
} satisfies TestRunnerConfig;
