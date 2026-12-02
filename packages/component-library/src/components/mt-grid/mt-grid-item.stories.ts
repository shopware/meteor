import type { Meta, StoryObj } from "@storybook/vue3";
import MtGridItem from "./mt-grid-item.vue";
import MtGrid from "./mt-grid.vue";
import MtText from "../mt-text/mt-text.vue";

export type MtGridItemMeta = Meta<typeof MtGridItem>;

const meta: MtGridItemMeta = {
  title: "Components/Grid/Grid item",
  component: MtGridItem,
  args: {
    gridColumn: "span 2",
    gridRow: "auto",
    padding: "base",
    background: "strong",
    borderRadius: "base",
  },
  render: (args) => ({
    components: { MtGridItem, MtGrid, MtText },
    setup: () => ({ args }),
    template: `
<mt-grid grid-template-columns="repeat(3, 1fr)" gap="base">
  <mt-grid-item v-bind="args">
    <mt-text>Configured item</mt-text>
  </mt-grid-item>
  <mt-grid-item v-for="n in 4" :key="n" padding="base" border="base" border-radius="base">
    <mt-text>Item {{ n }}</mt-text>
  </mt-grid-item>
</mt-grid>`,
  }),
};

export default meta;
export type MtGridItemStory = StoryObj<MtGridItemMeta>;

export const Default: MtGridItemStory = {
  parameters: {
    docs: {
      source: {
        language: "html",
        code: `<mt-grid grid-template-columns="repeat(3, 1fr)" gap="base">
  <mt-grid-item grid-column="span 2" padding="base" background="strong" border-radius="base">
    Configured item
  </mt-grid-item>
  ...
</mt-grid>`,
      },
    },
  },
};

export const RowSpan: MtGridItemStory = {
  name: "Row span",
  args: {
    gridColumn: "auto",
    gridRow: "span 2",
  },
  parameters: {
    docs: {
      source: {
        language: "html",
        code: `<mt-grid-item grid-row="span 2">
  Configured item
</mt-grid-item>`,
      },
    },
  },
};
