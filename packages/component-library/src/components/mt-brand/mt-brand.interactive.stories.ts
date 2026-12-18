import { expect } from "@storybook/test";

import meta, { Appearances, type MtBrandMeta, type MtBrandStory } from "./mt-brand.stories";

export default {
  ...meta,
  title: "Components/Brand/Interaction tests",
  tags: ["!autodocs"],
} as MtBrandMeta;

export const VisualTestAppearances: MtBrandStory = {
  ...Appearances,
  name: "Render the dark and light appearance",
  play: async ({ canvasElement }) => {
    expect(canvasElement.querySelector(".mt-brand__image--dark")).toBeInTheDocument();
    expect(canvasElement.querySelector(".mt-brand__image--light")).toBeInTheDocument();
  },
};
