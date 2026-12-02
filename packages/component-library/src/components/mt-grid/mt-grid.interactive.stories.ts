import meta, { type MtGridMeta, type MtGridStory } from "./mt-grid.stories";
import { TwoColumns, ColumnSpans, Responsive, FormLayout } from "./mt-grid.stories";

export default {
  ...meta,
  title: "Components/Grid/Interaction tests",
  tags: ["!autodocs"],
} as MtGridMeta;

export const VisualTestDefault: MtGridStory = {
  name: "Render grid with column spans",
};

export const VisualTestTwoColumns: MtGridStory = {
  ...TwoColumns,
  name: "Render two-column layout",
};

export const VisualTestColumnSpans: MtGridStory = {
  ...ColumnSpans,
  name: "Render 12-column layout with spans",
};

export const VisualTestResponsive: MtGridStory = {
  ...Responsive,
  name: "Render responsive grid in narrow and wide containers",
};

export const VisualTestFormLayout: MtGridStory = {
  ...FormLayout,
  name: "Render form layout",
};
