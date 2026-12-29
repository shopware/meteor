import type { TestRunnerConfig } from "@storybook/test-runner";
import { toMatchImageSnapshot } from "jest-image-snapshot";
import path from "node:path";

const customSnapshotsDir = path.resolve(path.join(__dirname, "..", "/__snapshots__"));
const customReceivedDir = path.resolve(path.join(__dirname, "..", "/__snapshots__/__received__"));

type Page = Parameters<NonNullable<TestRunnerConfig["postRender"]>>[0];
type TargetsByStory = Partial<Record<string, (page: Page) => ReturnType<Page["getByRole"]>>>;

const deliveryCard = (page: Page) => page.getByText("Express delivery", { exact: true });
const deliveryRadio = (page: Page) =>
  page.getByRole("radio", { name: "Standard delivery", exact: true });
const resizeHandle = (page: Page) => page.getByRole("separator");

// Native input activates CSS states that userEvent cannot simulate.
const hoverTargets: TargetsByStory = {
  "components-breadcrumb-interaction-tests--visual-test-hover-link": (page) =>
    page.getByRole("link", { name: "Products" }),
  "components-panel-interaction-tests--visual-test-hovered-handle": resizeHandle,
  "components-radio-group-interaction-tests--visual-test-hovered-card-item": deliveryCard,
  "components-radio-group-interaction-tests--visual-test-pressed-card-item": deliveryCard,
};

const focusTargets: TargetsByStory = {
  "components-panel-interaction-tests--visual-test-focused-handle": resizeHandle,
  "components-radio-group-interaction-tests--visual-test-focused-selected-card-item": deliveryRadio,
  "components-radio-group-interaction-tests--visual-test-focused-unselected-card-item":
    deliveryRadio,
};

const pressedStories = ["components-radio-group-interaction-tests--visual-test-pressed-card-item"];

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

    const hoverTarget = hoverTargets[context.id]?.(page);
    const focusTarget = focusTargets[context.id]?.(page);
    const isPressed = pressedStories.includes(context.id);

    await hoverTarget?.hover();

    if (isPressed) {
      await page.mouse.down();
    }

    if (focusTarget) {
      // Restore keyboard modality after native pointer tests so :focus-visible applies.
      await page.keyboard.press("Tab");
      await focusTarget.focus();
    }

    // wait 300ms before screenshot to make sure any pending animation is finished
    await (() => new Promise((resolve) => setTimeout(resolve, 300)))();

    // Disabling animations would cancel the scroll-driven fade of the scroll area
    const keepAnimations = context.id.startsWith("components-scroll-area-interaction-tests");

    const image = await page.screenshot({
      animations: keepAnimations ? "allow" : "disabled",
    });

    if (isPressed) {
      await page.mouse.up();
    }

    if (hoverTarget) {
      await page.mouse.move(0, 0);
    }

    if (focusTarget) {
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
