import meta, { WithPanels, type MtPageMeta, type MtPageStory } from "./mt-page.stories";

export default {
  ...meta,
  title: "Components/Page/Interaction tests",
  tags: ["!autodocs"],
} as MtPageMeta;

export const VisualTestWithPanels: MtPageStory = {
  ...WithPanels,
  name: "Render header, content and panels",
  args: {
    breakpoint: 0,
  },
};

export const VisualTestMobile: MtPageStory = {
  ...WithPanels,
  name: "Render the mobile header with the panel triggers",
  decorators: [() => ({ template: '<div style="width: 390px;"><story /></div>' })],
};
