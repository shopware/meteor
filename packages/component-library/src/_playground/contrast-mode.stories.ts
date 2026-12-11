import type { Meta, StoryObj } from "@storybook/vue3";
import ContrastMode from "./contrast-mode.vue";

// Temporary page for checking the contrast mode. Switch the theme in the toolbar.
const meta: Meta<typeof ContrastMode> = {
  title: "Playground/Contrast mode",
  component: ContrastMode,
  tags: ["!autodocs"],
  parameters: { layout: "fullscreen", controls: { disable: true } },
};

export default meta;

export const Components: StoryObj<typeof ContrastMode> = {};
