import type { Meta, StoryObj } from "@storybook/vue3";
import MtAppHeader from "./mt-app-header.vue";
import MtButton from "../mt-button/mt-button.vue";
import MtIcon from "../mt-icon/mt-icon.vue";
import { demoComponents, demoLinkComponent, shortDemoSections } from "./_mocks/demo-navigation";

export type MtAppHeaderMeta = Meta<typeof MtAppHeader>;

const headerTemplate = `
<mt-app-header v-bind="args" :link-component="linkComponent">
  <template #start>
    <mt-brand title="Demo shop" subtitle="Shopware" />
  </template>

  <template #actions>
    <mt-button variant="tertiary" size="default" square aria-label="Notifications">
      <template #iconFront>
        <mt-icon name="regular-bell" size="var(--scale-size-16)" decorative />
      </template>
    </mt-button>
  </template>

  <template #end="{ isMobile }">
    <mt-user-menu name="Max Mustermann" subtitle="Administrator" :compact="!isMobile">
      <mt-action-menu-group>
        <mt-action-menu-item icon="sign-out" variant="critical">Log out</mt-action-menu-item>
      </mt-action-menu-group>
    </mt-user-menu>
  </template>
</mt-app-header>`;

const meta: MtAppHeaderMeta = {
  title: "Components/App Header",
  component: MtAppHeader,
  parameters: {
    docs: {
      description: {
        component:
          "**Experimental:** This component is in a testing phase, and its API and behavior are not stable yet. Props, events, slots, visual behavior, or accessibility details may change without notice, and the component may be removed at any time.",
      },
      source: {
        language: "html",
        code: headerTemplate
          .trim()
          .replace('v-bind="args" :link-component="linkComponent"', ':sections="sections"'),
      },
    },
  },
  args: {
    sections: shortDemoSections,
  },
  render: (args) => ({
    components: { ...demoComponents, MtAppHeader, MtButton, MtIcon },
    setup: () => ({ args, linkComponent: demoLinkComponent }),
    template: headerTemplate,
  }),
};

export default meta;
export type MtAppHeaderStory = StoryObj<MtAppHeaderMeta>;

export const Default: MtAppHeaderStory = {};

export const Mobile: MtAppHeaderStory = {
  decorators: [() => ({ template: '<div style="width: 600px;"><story /></div>' })],
  parameters: {
    docs: {
      description: {
        story:
          "In a header narrower than `breakpoint`, a button opens the start, the navigation and the end in a drawer. The actions stay in the header.",
      },
    },
  },
};
