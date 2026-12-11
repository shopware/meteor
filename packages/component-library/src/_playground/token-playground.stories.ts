import type { Meta, StoryObj } from "@storybook/vue3";
import TokenPlayground from "./token-playground.vue";

// Temporary page for trying out token mappings. It goes away once the mapping is final.
const meta: Meta<typeof TokenPlayground> = {
  title: "Playground/Tokens",
  component: TokenPlayground,
  tags: ["!autodocs"],
  parameters: { layout: "fullscreen", controls: { disable: true } },
};

export default meta;

export const StatusGroups: StoryObj<typeof TokenPlayground> = {};
