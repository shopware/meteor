import { within, userEvent } from "@storybook/test";
import { expect } from "@storybook/test";

import meta, { type MtBannerMeta, type MtBannerStory } from "./mt-banner.stories";
import MtBanner from "./mt-banner.vue";

export default {
  ...meta,
  title: "Components/Banner/Interaction tests",
  tags: ["!autodocs"],
} as MtBannerMeta;

export const VisualTestVariants: MtBannerStory = {
  name: "Render variants",
  render: (args) => ({
    components: { MtBanner },
    setup() {
      const variants = ["neutral", "info", "attention", "critical", "positive", "inherited"];

      return { args, variants };
    },
    template: `
      <mt-banner
        v-for="variant in variants"
        :key="variant"
        :variant="variant"
        :title="args.title"
        closable
      >
        {{ args.default }}
      </mt-banner>`,
  }),
};

export const VisualTestWithoutIcon: MtBannerStory = {
  name: "Render without icon",
  args: {
    hideIcon: true,
  },
};

export const VisualTestWithoutTitle: MtBannerStory = {
  name: "Render without title",
  args: {
    title: undefined,
    closable: true,
  },
};

export const VisualTestTitleOnly: MtBannerStory = {
  name: "Render with title only",
  args: {
    closable: true,
  },
  render: (args) => ({
    components: { MtBanner },
    setup() {
      return { args };
    },
    template: `<mt-banner v-bind="args" @close="args.close" />`,
  }),
};

export const VisualTestClose: MtBannerStory = {
  name: "Close the banner",
  args: {
    closable: true,
  },
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);

    expect(args.close).not.toHaveBeenCalled();

    await userEvent.click(canvas.getByRole("button"));

    expect(args.close).toHaveBeenCalledOnce();
  },
};
