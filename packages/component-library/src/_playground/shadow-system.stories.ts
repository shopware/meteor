import type { Meta, StoryObj } from "@storybook/vue3";
import ShadowSystem from "./shadow-system.vue";

// Temporary page for working out the shadow tokens (#989). It puts the shadow tokens on the components.
const meta: Meta<typeof ShadowSystem> = {
  title: "Playground/Shadows",
  component: ShadowSystem,
  tags: ["!autodocs"],
  parameters: { layout: "fullscreen", controls: { disable: true } },
};

export default meta;

export const Components: StoryObj<typeof ShadowSystem> = {};
