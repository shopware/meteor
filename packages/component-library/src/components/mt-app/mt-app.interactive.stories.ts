import { expect, waitFor, within } from "@storybook/test";
import { ref, type Component } from "vue";
import MtApp from "./mt-app.vue";
import { useAppRegions, type MtAppRegions } from "./composables/useAppRegions";

import meta, { Default, type MtAppMeta, type MtAppStory } from "./mt-app.stories";

export default {
  ...meta,
  title: "Components/App/Interaction tests",
  tags: ["!autodocs"],
} as MtAppMeta;

export const VisualTestDefault: MtAppStory = {
  ...Default,
  name: "Render navigation, page and sidebar",
  args: {
    breakpoint: 0,
  },
};

// The layout follows the viewport, not the size of the story.
export const VisualTestMobile: MtAppStory = {
  ...Default,
  name: "Render the mobile layout",
  parameters: {
    viewport: { defaultViewport: "mobile2" },
  },
};

/** Whether the content fills the shell, without the space that the frame leaves around it. */
function fillsShell(canvasElement: HTMLElement) {
  const { x, y, width, height } = within(canvasElement).getByRole("main").getBoundingClientRect();

  return x === 0 && y === 0 && width === window.innerWidth && height === window.innerHeight;
}

export const TestContentAloneFillsTheShell: MtAppStory = {
  name: "Shows content without anything around it without a frame",
  render: () => ({
    components: { MtApp },
    template: `<mt-app><p>Main content</p></mt-app>`,
  }),
  play: async ({ canvasElement }) => {
    await expect(fillsShell(canvasElement)).toBe(true);
  },
};

export const TestViewDropsTheFrame: MtAppStory = {
  name: "Drops the frame only for a view that asks for it and hides everything else",
  render: () => {
    const regions = ref<MtAppRegions>({ navigation: false });
    const View: Component = {
      setup() {
        useAppRegions(regions);

        return () => "Fullscreen view";
      },
    };

    return {
      components: { MtApp, View },
      setup: () => ({ regions }),
      template: `
        <mt-app :breakpoint="0">
          <template #navigation><a href="#">Orders</a></template>
          <View />
          <button @click="regions = { contentFrame: false }">Ask for no frame</button>
          <button @click="regions = { navigation: false, contentFrame: false }">Do both</button>
        </mt-app>`,
    };
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);

    await expect(fillsShell(canvasElement)).toBe(false);

    canvas.getByRole("button", { name: "Do both" }).click();
    await waitFor(async () => {
      await expect(fillsShell(canvasElement)).toBe(true);
    });

    canvas.getByRole("button", { name: "Ask for no frame" }).click();
    await waitFor(async () => {
      await expect(fillsShell(canvasElement)).toBe(false);
    });
  },
};
