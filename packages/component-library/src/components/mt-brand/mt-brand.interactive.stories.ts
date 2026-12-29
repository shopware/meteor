import meta, { Appearances, type MtBrandMeta, type MtBrandStory } from "./mt-brand.stories";

export default {
  ...meta,
  title: "Components/Brand/Interaction tests",
  tags: ["!autodocs"],
} as MtBrandMeta;

export const VisualTestAppearances: MtBrandStory = {
  ...Appearances,
  name: "Render the primary and the secondary appearance",
};
