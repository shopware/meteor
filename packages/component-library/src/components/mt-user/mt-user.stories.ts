import type { Meta, StoryObj } from "@storybook/vue3";
import MtUser from "./mt-user.vue";

export type MtUserMeta = Meta<typeof MtUser>;

const meta: MtUserMeta = {
  title: "Components/User",
  component: MtUser,
  parameters: {
    docs: {
      description: {
        component:
          "**Experimental:** This component is in a testing phase, and its API and behavior are not stable yet. Props, events, slots, visual behavior, or accessibility details may change without notice, and the component may be removed at any time.",
      },
    },
  },
  args: {
    name: "Jane Doe",
    subheading: "jane.doe@example.com",
    compact: false,
  },
  render: (args) => ({
    components: { MtUser },
    setup: () => ({ args }),
    template: `
      <div style="max-width: 15rem;">
        <mt-user
          :name="args.name"
          :subheading="args.subheading"
          :image-url="args.imageUrl"
          :compact="args.compact"
        />
      </div>`,
  }),
};

export default meta;
export type MtUserStory = StoryObj<MtUserMeta>;

export const Default: MtUserStory = {};

export const States: MtUserStory = {
  render: () => ({
    components: { MtUser },
    template: `
      <div style="display: grid; gap: 16px; width: 200px;">
        <mt-user name="Jane Doe" subheading="jane.doe@example.com" />
        <mt-user name="Jane Doe" />
        <mt-user
          name="Jane Elizabeth Alexandra Doe-Richardson"
          subheading="jane.elizabeth.doe-richardson@example.com"
        />
        <mt-user name="Jane Doe" subheading="jane.doe@example.com" compact />
      </div>`,
  }),
};
