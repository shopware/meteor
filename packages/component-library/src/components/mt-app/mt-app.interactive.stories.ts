import meta, { Default, type MtAppMeta, type MtAppStory } from "./mt-app.stories";

export default {
  ...meta,
  title: "Components/App/Interaction tests",
  tags: ["!autodocs"],
} as MtAppMeta;

export const VisualTestDefault: MtAppStory = {
  ...Default,
  name: "Render navigation, page and sidebar",
  args: {
    breakpoint: 0,
  },
};

// The layout follows the viewport, not the size of the story.
export const VisualTestMobile: MtAppStory = {
  ...Default,
  name: "Render the mobile layout",
  parameters: {
    viewport: { defaultViewport: "mobile2" },
  },
};
