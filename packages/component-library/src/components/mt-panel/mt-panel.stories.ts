import type { Meta, StoryObj } from "@storybook/vue3";
import MtPanel from "./mt-panel.vue";
import MtPage from "../mt-page/mt-page.vue";
import MtText from "../mt-text/mt-text.vue";

export type MtPanelMeta = Meta<typeof MtPanel>;

const meta: MtPanelMeta = {
  title: "Components/Panel",
  component: MtPanel,
  parameters: {
    layout: "fullscreen",
    docs: {
      description: {
        component:
          "**Experimental:** This component is in a testing phase, and its API and behavior are not stable yet. Props, events, slots, visual behavior, or accessibility details may change without notice, and the component may be removed at any time.",
      },
    },
  },
  args: {
    label: "Details",
    defaultWidth: 300,
    minWidth: 240,
    maxWidth: 400,
    resizable: true,
  },
  render: (args) => ({
    components: { MtPage, MtPanel, MtText },
    setup: () => ({ args }),
    template: `
      <div style="height: 320px;">
        <mt-page :breadcrumbs="[{ label: 'Running shoes' }]" :breakpoint="0">
          <mt-text size="xs">The content of the page.</mt-text>

          <template #panel-end>
            <mt-panel v-bind="args">
              <aside aria-label="Details" style="padding: var(--scale-size-16);">
                <mt-text size="xs">A panel after the content.</mt-text>
              </aside>
            </mt-panel>
          </template>
        </mt-page>
      </div>`,
  }),
};

export default meta;
export type MtPanelStory = StoryObj<MtPanelMeta>;

export const Default: MtPanelStory = {};

export const Closable: MtPanelStory = {
  args: {
    closable: true,
  },
};

export const WithoutBorder: MtPanelStory = {
  name: "Without a border",
  args: {
    bordered: false,
  },
};
