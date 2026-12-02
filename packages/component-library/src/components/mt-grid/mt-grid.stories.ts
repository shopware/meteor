import type { Meta, StoryObj } from "@storybook/vue3";
import MtGrid from "./mt-grid.vue";
import MtGridItem from "./mt-grid-item.vue";
import MtQueryContainer from "../mt-query-container/mt-query-container.vue";
import MtThemeProvider from "../mt-theme-provider/mt-theme-provider.vue";
import MtCard from "../mt-card/mt-card.vue";
import MtText from "../mt-text/mt-text.vue";
import MtTextField from "../mt-text-field/mt-text-field.vue";
import MtNumberField from "../mt-number-field/mt-number-field.vue";
import MtSwitch from "../mt-switch/mt-switch.vue";

export type MtGridMeta = Meta<typeof MtGrid>;

const sharedComponents = {
  MtGrid,
  MtGridItem,
  MtQueryContainer,
  MtThemeProvider,
  MtCard,
  MtText,
  MtTextField,
  MtNumberField,
  MtSwitch,
};

const meta: MtGridMeta = {
  title: "Components/Grid",
  component: MtGrid,
  args: {
    gridTemplateColumns: "repeat(2, 1fr)",
    gap: "small",
    justifyContent: "center",
  },
  render: (args) => ({
    components: sharedComponents,
    setup: () => ({ args }),
    template: `
<mt-grid v-bind="args">
  <mt-grid-item grid-column="span 2" border="base" border-style="dashed" padding="base">
    <mt-text>Summary of sales</mt-text>
  </mt-grid-item>
  <mt-grid-item grid-column="span 1" border="base" border-style="dashed" padding="base">
    <mt-text>Orders</mt-text>
  </mt-grid-item>
  <mt-grid-item grid-column="auto" border="base" border-style="dashed" padding="base">
    <mt-text>Customers</mt-text>
  </mt-grid-item>
</mt-grid>`,
  }),
};

export default meta;
export type MtGridStory = StoryObj<MtGridMeta>;

export const Default: MtGridStory = {
  parameters: {
    docs: {
      source: {
        language: "html",
        code: `<mt-grid grid-template-columns="repeat(2, 1fr)" gap="small" justify-content="center">
  <mt-grid-item grid-column="span 2" border="base" border-style="dashed">
    Summary of sales
  </mt-grid-item>
  <mt-grid-item grid-column="span 1" border="base" border-style="dashed">
    Orders
  </mt-grid-item>
  <mt-grid-item grid-column="auto" border="base" border-style="dashed">
    Customers
  </mt-grid-item>
</mt-grid>`,
      },
    },
  },
};

export const TwoColumns: MtGridStory = {
  name: "Two-column layout",
  render: () => ({
    components: sharedComponents,
    template: `
<mt-theme-provider :future="{ removeDefaultMargin: true }">
  <mt-grid grid-template-columns="repeat(12, 1fr)" gap="base">
    <mt-grid-item grid-column="span 6" grid-row="span 1">
      <mt-card title="Left column" />
    </mt-grid-item>
    <mt-grid-item grid-column="span 6" grid-row="span 1">
      <mt-card title="Right column" />
    </mt-grid-item>
  </mt-grid>
</mt-theme-provider>`,
  }),
  parameters: {
    docs: {
      source: {
        language: "html",
        code: `<mt-grid grid-template-columns="repeat(12, 1fr)" gap="base">
  <mt-grid-item grid-column="span 6" grid-row="span 1">
    <mt-card title="Left column" />
  </mt-grid-item>
  <mt-grid-item grid-column="span 6" grid-row="span 1">
    <mt-card title="Right column" />
  </mt-grid-item>
</mt-grid>`,
      },
    },
  },
};

export const ColumnSpans: MtGridStory = {
  name: "Column spans",
  render: () => ({
    components: sharedComponents,
    template: `
<mt-grid grid-template-columns="repeat(12, 1fr)" gap="base">
  <mt-grid-item grid-column="span 12" grid-row="span 1" border="base" border-radius="base" padding="base">
    <mt-text>Full width (12 columns)</mt-text>
  </mt-grid-item>
  <mt-grid-item grid-column="span 6" grid-row="span 1" border="base" border-radius="base" padding="base">
    <mt-text>Half width (6 columns)</mt-text>
  </mt-grid-item>
  <mt-grid-item grid-column="span 6" grid-row="span 1" border="base" border-radius="base" padding="base">
    <mt-text>Half width (6 columns)</mt-text>
  </mt-grid-item>
  <mt-grid-item grid-column="span 4" grid-row="span 1" border="base" border-radius="base" padding="base">
    <mt-text>Third width (4 columns)</mt-text>
  </mt-grid-item>
  <mt-grid-item grid-column="span 4" grid-row="span 1" border="base" border-radius="base" padding="base">
    <mt-text>Third width (4 columns)</mt-text>
  </mt-grid-item>
  <mt-grid-item grid-column="span 4" grid-row="span 1" border="base" border-radius="base" padding="base">
    <mt-text>Third width (4 columns)</mt-text>
  </mt-grid-item>
</mt-grid>`,
  }),
  parameters: {
    docs: {
      source: {
        language: "html",
        code: `<mt-grid grid-template-columns="repeat(12, 1fr)" gap="base">
  <mt-grid-item grid-column="span 12">Full width</mt-grid-item>
  <mt-grid-item grid-column="span 6">Half width</mt-grid-item>
  <mt-grid-item grid-column="span 6">Half width</mt-grid-item>
  <mt-grid-item grid-column="span 4">Third width</mt-grid-item>
  <mt-grid-item grid-column="span 4">Third width</mt-grid-item>
  <mt-grid-item grid-column="span 4">Third width</mt-grid-item>
</mt-grid>`,
      },
    },
  },
};

export const Responsive: MtGridStory = {
  name: "Responsive with container queries",
  render: () => ({
    components: sharedComponents,
    setup: () => ({ widths: ["375px", "450px"] }),
    template: `
<mt-grid gap="large">
  <div v-for="width in widths" :key="width" :style="{ inlineSize: width }">
    <mt-text size="xs" color="color-text-secondary-default">Container: {{ width }}</mt-text>
    <mt-query-container>
      <mt-grid grid-template-columns="@container (inline-size > 400px) 1fr 1fr 1fr, 1fr" gap="base">
        <mt-grid-item v-for="n in 3" :key="n" padding="small" background="strong" border-radius="small">
          <mt-text>Item {{ n }}</mt-text>
        </mt-grid-item>
      </mt-grid>
    </mt-query-container>
  </div>
</mt-grid>`,
  }),
  parameters: {
    docs: {
      source: {
        language: "html",
        code: `<mt-query-container>
  <mt-grid
    grid-template-columns="@container (inline-size > 400px) 1fr 1fr 1fr, 1fr"
    gap="base"
  >
    <mt-grid-item padding="small" background="strong">Item 1</mt-grid-item>
    <mt-grid-item padding="small" background="strong">Item 2</mt-grid-item>
    <mt-grid-item padding="small" background="strong">Item 3</mt-grid-item>
  </mt-grid>
</mt-query-container>`,
      },
    },
  },
};

export const FormLayout: MtGridStory = {
  name: "Form layout",
  render: () => ({
    components: sharedComponents,
    template: `
<mt-theme-provider :future="{ removeDefaultMargin: true }">
  <mt-card title="Shipping">
    <mt-query-container>
      <mt-grid
        grid-template-columns="@container (inline-size > 480px) 1fr 1fr, 1fr"
        gap="large-200"
        align-items="end"
      >
        <mt-text-field label="Delivery time" />
        <mt-number-field label="Restock time in days" />
        <mt-text-field label="Minimum order quantity" />
        <mt-text-field label="Purchase steps" />
        <mt-text-field label="Maximum order quantity" />
        <mt-switch label="Free shipping" bordered />
      </mt-grid>
    </mt-query-container>
  </mt-card>
</mt-theme-provider>`,
  }),
  parameters: {
    docs: {
      source: {
        language: "html",
        code: `<mt-card title="Shipping">
  <mt-query-container>
    <mt-grid
      grid-template-columns="@container (inline-size > 480px) 1fr 1fr, 1fr"
      gap="large-200"
      align-items="end"
    >
      <mt-text-field label="Delivery time" />
      <mt-number-field label="Restock time in days" />
      ...
    </mt-grid>
  </mt-query-container>
</mt-card>`,
      },
    },
  },
};
