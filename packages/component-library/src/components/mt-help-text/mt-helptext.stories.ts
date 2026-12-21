import { defineStory } from "@/_internal/story-helper";
import MtHelpText from "./mt-help-text.vue";
import MtText from "../mt-text/mt-text.vue";
import type { Meta } from "@storybook/vue3";

type MtHelpTextMeta = Meta<typeof MtHelpText>;

const meta = {
  title: "Components/Help Text",
  component: MtHelpText,
  args: {
    text: "Help text",
  },
} as MtHelpTextMeta;

export default meta;

export const Default = defineStory({
  parameters: {
    docs: {
      source: {
        language: "html",
        code: `<mt-help-text text="This field is required for checkout" />`,
      },
    },
  },
});

export const WithLabel = defineStory({
  args: {
    label: "Gross price",
    text: "The price including all taxes and fees",
  },
});

export const WithLabelAndCustomTypography = defineStory({
  args: {
    label: "Gross price",
    text: "The price including all taxes and fees",
  },
  render: (args) => ({
    components: { MtHelpText, MtText },
    setup() {
      return { args };
    },
    template: `
      <mt-text size="l" weight="semibold">
        <mt-help-text v-bind="args" />
      </mt-text>
      <mt-text size="xs" color="color-text-secondary-default">
        <mt-help-text v-bind="args" />
      </mt-text>
    `,
  }),
});
