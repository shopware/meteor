import type { Meta, StoryObj } from "@storybook/vue3";
import MtAppHeader from "./mt-app-header.vue";
import MtButton from "../mt-button/mt-button.vue";
import MtIcon from "../mt-icon/mt-icon.vue";
import MtBrand from "../mt-brand/mt-brand.vue";
import MtUserMenu from "../mt-user-menu/mt-user-menu.vue";
import MtActionMenuGroup from "../mt-action-menu-group/mt-action-menu-group.vue";
import MtActionMenuItem from "../mt-action-menu-item/mt-action-menu-item.vue";
import { demoLinkComponent, shortDemoSections } from "./_mocks/demo-navigation";

export type MtAppHeaderMeta = Meta<typeof MtAppHeader>;

const headerTemplate = `
<mt-app-header v-bind="args" :link-component="linkComponent">
  <template #header-start>
    <mt-brand heading="Demo shop" subheading="Shopware" />
  </template>

  <template #actions>
    <mt-button variant="tertiary" size="default" square aria-label="Notifications">
      <template #iconFront>
        <mt-icon name="regular-bell" size="var(--scale-size-16)" decorative />
      </template>
    </mt-button>
  </template>

  <template #header-end="{ isMobile }">
    <mt-user-menu name="Jane Doe" subheading="Administrator" :compact="!isMobile">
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
    components: {
      MtAppHeader,
      MtActionMenuGroup,
      MtActionMenuItem,
      MtBrand,
      MtButton,
      MtIcon,
      MtUserMenu,
    },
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
          "In a header narrower than `breakpoint`, a button opens the navigation in a drawer, with the slots `header-start` and `header-end` around it. The actions stay in the header.",
      },
    },
  },
};
