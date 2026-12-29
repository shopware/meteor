import meta, { Widths, type MtContainerMeta, type MtContainerStory } from "./mt-container.stories";

export default {
  ...meta,
  title: "Components/Container/Interaction tests",
  tags: ["!autodocs"],
} as MtContainerMeta;

export const VisualTestWidths: MtContainerStory = {
  ...Widths,
  name: "Render each width centered",
};
