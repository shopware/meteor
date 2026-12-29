import type { Meta, StoryObj } from "@storybook/vue3";
import MtBrand from "./mt-brand.vue";

export type MtBrandMeta = Meta<typeof MtBrand>;

const meta: MtBrandMeta = {
  title: "Components/Brand",
  component: MtBrand,
  parameters: {
    docs: {
      description: {
        component:
          "**Experimental:** This component is in a testing phase, and its API and behavior are not stable yet. Props, events, slots, visual behavior, or accessibility details may change without notice, and the component may be removed at any time.",
      },
    },
  },
  args: {
    heading: "Meteor",
    subheading: "Shopware",
    variant: "shopware",
    appearance: "primary",
    compact: false,
  },
  argTypes: {
    variant: {
      control: { type: "select" },
      options: ["shopware", "copilot", "intelligence", "nexus", "payments"],
    },
    appearance: {
      control: { type: "select" },
      options: ["primary", "secondary"],
    },
  },
  render: (args) => ({
    components: { MtBrand },
    setup: () => ({ args }),
    template: `
<div style="width: 300px;">
  <mt-brand v-bind="args" />
</div>`,
  }),
};

export default meta;
export type MtBrandStory = StoryObj<MtBrandMeta>;

export const Default: MtBrandStory = {
  parameters: {
    docs: {
      source: {
        language: "html",
        code: `<mt-brand heading="Meteor" subheading="Shopware" />`,
      },
    },
  },
};

export const WithoutSubheading: MtBrandStory = {
  name: "Without subheading",
  args: {
    subheading: undefined,
  },
};

export const LongHeading: MtBrandStory = {
  name: "Long heading",
  args: {
    heading: "The demo shop with a very long name that does not fit",
  },
  parameters: {
    docs: {
      description: {
        story: "A heading that does not fit is cut off with an ellipsis.",
      },
    },
  },
};

export const Variants: MtBrandStory = {
  args: {
    subheading: undefined,
  },
  parameters: {
    docs: {
      description: {
        story: "Each variant shows the logo of one Shopware product.",
      },
      source: {
        language: "html",
        code: `<mt-brand heading="Shopware Copilot" variant="copilot" />`,
      },
    },
  },
  render: (args) => ({
    components: { MtBrand },
    setup: () => ({ args }),
    template: `
<div style="display: flex; flex-direction: column; gap: 16px; width: 300px;">
  <mt-brand v-bind="args" variant="shopware" heading="Shopware" />
  <mt-brand v-bind="args" variant="copilot" heading="Shopware Copilot" />
  <mt-brand v-bind="args" variant="intelligence" heading="Shopware Intelligence" />
  <mt-brand v-bind="args" variant="nexus" heading="Shopware Nexus" />
  <mt-brand v-bind="args" variant="payments" heading="Shopware Payments" />
</div>`,
  }),
};

export const Appearances: MtBrandStory = {
  args: {
    heading: "Shopware Payments",
    subheading: undefined,
    variant: "payments",
  },
  parameters: {
    docs: {
      description: {
        story:
          "The primary appearance shows a white mark on a brand box, the secondary appearance a brand mark on a white box.",
      },
      source: {
        language: "html",
        code: `<mt-brand heading="Shopware Payments" variant="payments" appearance="secondary" />`,
      },
    },
  },
  render: (args) => ({
    components: { MtBrand },
    setup: () => ({ args }),
    template: `
<div style="display: flex; flex-direction: column; gap: 16px; width: 300px;">
  <mt-brand v-bind="args" appearance="primary" />
  <div style="padding: 16px; background: var(--color-background-tertiary-default);">
    <mt-brand v-bind="args" appearance="secondary" />
  </div>
</div>`,
  }),
};

export const Compact: MtBrandStory = {
  args: {
    compact: true,
  },
  parameters: {
    docs: {
      description: {
        story: "Shows only the logo. The heading stays available to screen readers.",
      },
      source: {
        language: "html",
        code: `<mt-brand heading="Demo shop" compact />`,
      },
    },
  },
};
