import meta, {
  type MtContentHeaderMeta,
  type MtContentHeaderStory,
} from "./mt-content-header.stories";

export default {
  ...meta,
  title: "Components/Content Header/Interaction tests",
  tags: ["!autodocs"],
} as MtContentHeaderMeta;

export const VisualTestDefault: MtContentHeaderStory = {
  name: "Render title, actions and information",
};

export const VisualTestNarrow: MtContentHeaderStory = {
  name: "Wrap the actions below the title when narrow",
  decorators: [() => ({ template: '<div style="width: 320px;"><story /></div>' })],
};
