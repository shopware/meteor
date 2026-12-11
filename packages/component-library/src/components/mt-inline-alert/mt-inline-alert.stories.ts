import type { StoryObj } from "@storybook/vue3";
import type { SlottedMeta } from "@/_internal/story-helper";
import MtInlineAlert from "./mt-inline-alert.vue";
import MtLink from "../mt-link/mt-link.vue";
import MtTooltip from "../mt-tooltip/mt-tooltip.vue";

export type MtInlineAlertMeta = SlottedMeta<typeof MtInlineAlert, "default">;

const meta: MtInlineAlertMeta = {
  title: "Components/Inline Alert",
  component: MtInlineAlert,
  args: {
    variant: "info",
    default: "Changes to the price apply to new orders only.",
  },
  argTypes: {
    variant: {
      control: { type: "select" },
      options: ["neutral", "info", "attention", "critical", "positive"],
    },
  },
  render: (args) => ({
    components: { MtInlineAlert },
    setup() {
      return { args };
    },
    template: `<mt-inline-alert :variant="args.variant">{{ args.default }}</mt-inline-alert>`,
  }),
};

export default meta;
export type MtInlineAlertStory = StoryObj<MtInlineAlertMeta>;

export const Default: MtInlineAlertStory = {};

export const Variants: MtInlineAlertStory = {
  render: () => ({
    components: { MtInlineAlert },
    template: `
      <div style="display: flex; flex-direction: column; gap: 8px;">
        <mt-inline-alert variant="neutral">Neutral message</mt-inline-alert>
        <mt-inline-alert variant="info">Info message</mt-inline-alert>
        <mt-inline-alert variant="attention">Attention message</mt-inline-alert>
        <mt-inline-alert variant="critical">Critical message</mt-inline-alert>
        <mt-inline-alert variant="positive">Positive message</mt-inline-alert>
      </div>`,
  }),
};

export const WithLinksAndTooltip: MtInlineAlertStory = {
  name: "With links and tooltip",
  render: () => ({
    components: { MtInlineAlert, MtLink, MtTooltip },
    template: `
      <mt-inline-alert variant="info">
        Read the <mt-link as="a" to="#" variant="neutral">documentation</mt-link> or ask in the
        <mt-tooltip content="Our community forum">
          <template #default="params">
            <mt-link as="a" to="#" variant="neutral" v-bind="params">forum</mt-link>
          </template>
        </mt-tooltip>
        if you get stuck.
      </mt-inline-alert>`,
  }),
};
