import { within, expect } from "@storybook/test";

import MtInlineAlert from "./mt-inline-alert.vue";
import meta, { type MtInlineAlertMeta, type MtInlineAlertStory } from "./mt-inline-alert.stories";

export default {
  ...meta,
  title: "Components/Inline Alert/Interaction tests",
  tags: ["!autodocs"],
} as MtInlineAlertMeta;

export const VisualTestVariants: MtInlineAlertStory = {
  name: "Render all variants",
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

export const VisualTestWrappingText: MtInlineAlertStory = {
  name: "Keep the icon on the first line when the text wraps",
  render: () => ({
    components: { MtInlineAlert },
    template: `
      <div style="max-width: 240px;">
        <mt-inline-alert variant="attention">
          This message is long enough to wrap onto several lines, while the icon stays on the first one.
        </mt-inline-alert>
      </div>`,
  }),
};

export const TestRendersSlotContent: MtInlineAlertStory = {
  name: "Renders the slot content",
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);

    expect(canvas.getByText("Changes to the price apply to new orders only.")).toBeVisible();
  },
};
