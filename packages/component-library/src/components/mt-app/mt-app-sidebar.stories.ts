import type { StoryObj } from "@storybook/vue3";
import type { SlottedMeta } from "@/_internal/story-helper";
import MtAppSidebar from "./mt-app-sidebar.vue";
import MtButton from "../mt-button/mt-button.vue";
import MtIcon from "../mt-icon/mt-icon.vue";
import MtBrand from "../mt-brand/mt-brand.vue";
import MtUserMenu from "../mt-user-menu/mt-user-menu.vue";
import MtActionMenuGroup from "../mt-action-menu-group/mt-action-menu-group.vue";
import MtActionMenuItem from "../mt-action-menu-item/mt-action-menu-item.vue";
import {
  demoLinkComponent,
  demoSections,
  shortDemoSections,
  demoHeaderTemplate,
  demoFooterTemplate,
} from "./_mocks/demo-navigation";

export type MtAppSidebarMeta = SlottedMeta<typeof MtAppSidebar, "header" | "actions" | "footer">;

const components = { MtAppSidebar, MtActionMenuGroup, MtActionMenuItem, MtBrand, MtUserMenu };

const meta: MtAppSidebarMeta = {
  title: "Components/App Sidebar",
  component: MtAppSidebar,
  parameters: {
    docs: {
      description: {
        component:
          "**Experimental:** This component is in a testing phase, and its API and behavior are not stable yet. Props, events, slots, visual behavior, or accessibility details may change without notice, and the component may be removed at any time.",
      },
    },
  },
  args: {
    sections: demoSections,
    header: "",
    actions: "",
    footer: "",
  },
  argTypes: {
    header: { control: { type: "text" } },
    actions: { control: { type: "text" } },
    footer: { control: { type: "text" } },
  },
  render: (args) => ({
    components,
    setup: () => ({ args, linkComponent: demoLinkComponent }),
    template: `
<div style="height: 480px; display: flex;">
  <mt-app-sidebar :sections="args.sections" :link-component="linkComponent">
    <template v-if="args.header" #header>
      <div v-html="args.header"></div>
    </template>
    <template v-else #header>
      ${demoHeaderTemplate}
    </template>

    <template v-if="args.actions" #actions>
      <div v-html="args.actions"></div>
    </template>

    <template v-if="args.footer" #footer>
      <div v-html="args.footer"></div>
    </template>
    <template v-else #footer>
      ${demoFooterTemplate}
    </template>
  </mt-app-sidebar>
</div>`,
  }),
};

export default meta;
export type MtAppSidebarStory = StoryObj<MtAppSidebarMeta>;

export const Default: MtAppSidebarStory = {
  parameters: {
    docs: {
      source: {
        language: "html",
        code: `<mt-app-sidebar :sections="sections">
  <template #header>
    <mt-brand heading="Demo shop" subheading="Shopware" />
  </template>

  <template #footer>
    <mt-user-menu name="Jane Doe" subheading="Administrator">
      <mt-action-menu-group>
        <mt-action-menu-item icon="sign-out" variant="critical" @select="logout">
          Log out
        </mt-action-menu-item>
      </mt-action-menu-group>
    </mt-user-menu>
  </template>
</mt-app-sidebar>`,
      },
    },
  },
};

export const ShortNavigation: MtAppSidebarStory = {
  name: "Short navigation",
  args: {
    sections: shortDemoSections,
  },
  parameters: {
    docs: {
      description: {
        story:
          "When the navigation fits, nothing scrolls. The footer still sits at the bottom of the sidebar.",
      },
    },
  },
};

export const WithActions: MtAppSidebarStory = {
  name: "With actions",
  render: () => ({
    components: { ...components, MtButton, MtIcon },
    setup: () => ({ sections: demoSections, linkComponent: demoLinkComponent }),
    template: `
<div style="height: 480px; display: flex;">
  <mt-app-sidebar :sections="sections" :link-component="linkComponent">
    <template #header>
      ${demoHeaderTemplate}
    </template>

    <template #actions>
      <mt-button variant="tertiary" size="default" square aria-label="Notifications">
        <template #iconFront>
          <mt-icon name="regular-bell" size="var(--scale-size-16)" decorative />
        </template>
      </mt-button>
    </template>

    <template #footer>
      ${demoFooterTemplate}
    </template>
  </mt-app-sidebar>
</div>`,
  }),
  parameters: {
    docs: {
      description: {
        story:
          "The `actions` slot sits below the header, for example for a button that opens the notifications.",
      },
      source: {
        language: "html",
        code: `<mt-app-sidebar :sections="sections">
  <template #header>
    <mt-brand heading="Demo shop" subheading="Shopware" />
  </template>

  <template #actions>
    <mt-button variant="tertiary" size="default" square aria-label="Notifications">
      <template #iconFront>
        <mt-icon name="regular-bell" size="var(--scale-size-16)" decorative />
      </template>
    </mt-button>
  </template>
</mt-app-sidebar>`,
      },
    },
  },
};
