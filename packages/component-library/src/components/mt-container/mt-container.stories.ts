import type { Meta, StoryObj } from "@storybook/vue3";
import MtContainer from "./mt-container.vue";
import MtText from "../mt-text/mt-text.vue";

export type MtContainerMeta = Meta<typeof MtContainer>;

const meta: MtContainerMeta = {
  title: "Components/Container",
  component: MtContainer,
  parameters: {
    docs: {
      description: {
        component:
          "**Experimental:** This component is in a testing phase, and its API and behavior are not stable yet. Props, events, slots, visual behavior, or accessibility details may change without notice, and the component may be removed at any time.",
      },
    },
  },
  args: {
    width: "m",
    as: "div",
  },
  argTypes: {
    width: {
      control: { type: "select" },
      options: ["s", "m", "l", "xl"],
    },
  },
  render: (args) => ({
    components: { MtContainer, MtText },
    setup: () => ({ args }),
    template: `
      <mt-container :width="args.width" :as="args.as">
        <mt-text size="xs">The content is limited to the maximum width and centered.</mt-text>
      </mt-container>`,
  }),
};

export default meta;
export type MtContainerStory = StoryObj<MtContainerMeta>;

export const Default: MtContainerStory = {};

export const Widths: MtContainerStory = {
  parameters: {
    layout: "fullscreen",
  },
  render: () => ({
    components: { MtContainer, MtText },
    setup: () => ({ widths: ["s", "m", "l", "xl"] }),
    // Scaled down, so that the widest container fits into the screenshot.
    template: `
      <div style="display: grid; gap: 8px; width: 1600px; zoom: 0.5;">
        <mt-container v-for="width in widths" :key="width" :width="width">
          <mt-text
            size="xs"
            style="padding: 8px; background: var(--color-background-tertiary-default);"
          >
            {{ width }}
          </mt-text>
        </mt-container>
      </div>`,
  }),
};
