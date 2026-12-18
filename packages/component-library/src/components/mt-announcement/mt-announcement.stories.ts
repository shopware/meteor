import type { Meta, StoryObj } from "@storybook/vue3";
import MtAnnouncement from "./mt-announcement.vue";

export type MtAnnouncementMeta = Meta<typeof MtAnnouncement>;

const meta: MtAnnouncementMeta = {
  title: "Components/Announcement",
  component: MtAnnouncement,
  parameters: {
    docs: {
      description: {
        component:
          "**Experimental:** This component is in a testing phase, and its API and behavior are not stable yet. Props, events, slots, visual behavior, or accessibility details may change without notice, and the component may be removed at any time.",
      },
    },
  },
  args: {
    variant: "info",
    icon: "megaphone",
    closable: false,
  },
  argTypes: {
    variant: {
      control: { type: "select" },
      options: ["neutral", "info", "attention", "critical", "positive"],
    },
  },
  render: (args) => ({
    components: { MtAnnouncement },
    setup: () => ({ args }),
    template: `
      <mt-announcement :variant="args.variant" :icon="args.icon" :closable="args.closable">
        Join our live product update on Thursday, November 20, at 3:00 PM CET.
      </mt-announcement>`,
  }),
};

export default meta;
export type MtAnnouncementStory = StoryObj<MtAnnouncementMeta>;

export const Default: MtAnnouncementStory = {};

export const Variants: MtAnnouncementStory = {
  render: () => ({
    components: { MtAnnouncement },
    template: `
      <div style="display: grid; gap: 8px;">
        <mt-announcement variant="neutral" icon="calendar">
          Our support team is away on December 24 and 25.
        </mt-announcement>
        <mt-announcement variant="info" icon="megaphone">
          Join our live product update on Thursday, November 20, at 3:00 PM CET.
        </mt-announcement>
        <mt-announcement variant="attention" icon="tools">
          Planned maintenance on Sunday, November 16, from 2:00 to 4:00 AM CET.
        </mt-announcement>
        <mt-announcement variant="critical" icon="exclamation-circle" closable>
          Orders can't be saved right now. We are working on a fix.
        </mt-announcement>
        <mt-announcement variant="positive" icon="check-circle" closable>
          Everything works again. Thanks for your patience.
        </mt-announcement>
      </div>`,
  }),
};
