import meta, { States, type MtUserMeta, type MtUserStory } from "./mt-user.stories";

export default {
  ...meta,
  title: "Components/User/Interaction tests",
  tags: ["!autodocs"],
} as MtUserMeta;

export const VisualTestStates: MtUserStory = {
  ...States,
  name: "Render with and without a subheading, with long texts and compact",
};
