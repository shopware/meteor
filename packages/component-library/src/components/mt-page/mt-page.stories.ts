import type { Meta, StoryObj } from "@storybook/vue3";
import MtPage from "./mt-page.vue";
import MtButton from "../mt-button/mt-button.vue";
import MtPanel from "../mt-panel/mt-panel.vue";
import MtText from "../mt-text/mt-text.vue";

export type MtPageMeta = Meta<typeof MtPage>;

const meta: MtPageMeta = {
  title: "Components/Page",
  component: MtPage,
  parameters: {
    docs: {
      description: {
        component:
          "**Experimental:** This component is in a testing phase, and its API and behavior are not stable yet. Props, events, slots, visual behavior, or accessibility details may change without notice, and the component may be removed at any time.",
      },
    },
    layout: "fullscreen",
  },
  args: {
    width: "full",
    breadcrumbs: [{ label: "Products", to: "#", icon: "products" }, { label: "Running shoes" }],
  },
  argTypes: {
    width: {
      control: { type: "select" },
      options: ["s", "m", "l", "xl", "full"],
    },
  },
  render: (args) => ({
    components: { MtPage, MtButton, MtText },
    setup: () => ({ args }),
    template: `
      <div style="height: 480px;">
        <mt-page
          :width="args.width"
          :inset="args.inset"
          :loading="args.loading"
          :breadcrumbs="args.breadcrumbs"
          :breakpoint="args.breakpoint"
          :closable="args.closable"
        >
          <template #actions>
            <mt-button variant="primary" size="default">Save</mt-button>
          </template>

          <mt-text size="xs">The content of the page.</mt-text>
        </mt-page>
      </div>`,
  }),
};

export default meta;
export type MtPageStory = StoryObj<MtPageMeta>;

export const Default: MtPageStory = {};

export const WithPanels: MtPageStory = {
  render: (args) => ({
    components: { MtPage, MtButton, MtPanel, MtText },
    setup: () => ({ args }),
    template: `
      <div style="height: 480px;">
        <mt-page :width="args.width" :breadcrumbs="args.breadcrumbs" :breakpoint="args.breakpoint">
          <template #actions>
            <mt-button variant="primary" size="default">Save</mt-button>
          </template>

          <template #panel-start>
            <mt-panel label="Filters">
              <mt-text size="xs" style="padding: var(--scale-size-16);">A panel before the content.</mt-text>
            </mt-panel>
          </template>

          <mt-text size="xs">The content of the page.</mt-text>

          <template #panel-end>
            <mt-panel label="Details">
              <mt-text size="xs" style="padding: var(--scale-size-16);">A panel after the content.</mt-text>
            </mt-panel>
          </template>
        </mt-page>
      </div>`,
  }),
};
