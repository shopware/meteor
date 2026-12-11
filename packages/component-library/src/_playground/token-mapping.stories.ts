import type { Meta, StoryObj } from "@storybook/vue3";
import TokenMapping from "./token-mapping.vue";

// Temporary page that shows which primitive each color token uses. It goes away once the mapping is final.
const meta: Meta<typeof TokenMapping> = {
  title: "Playground/Token mapping",
  component: TokenMapping,
  tags: ["!autodocs"],
  parameters: { layout: "fullscreen", controls: { disable: true } },
};

export default meta;

export const Mapping: StoryObj<typeof TokenMapping> = {};
