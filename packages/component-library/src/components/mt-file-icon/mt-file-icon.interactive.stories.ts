import { expect } from "@storybook/test";
import meta, {
  Categories,
  Fluid,
  Sizes,
  Variants,
  type MtFileIconMeta,
  type MtFileIconStory,
} from "./mt-file-icon.stories";

export default {
  ...meta,
  title: "Components/File Icon/Interaction tests",
  tags: ["!autodocs"],
} as MtFileIconMeta;

export const VisualTestVariants: MtFileIconStory = {
  ...Variants,
  name: "Render variants",
};

export const VisualTestCategories: MtFileIconStory = {
  ...Categories,
  name: "Render categories",
};

// A fixed set with every label color, so adding a format does not change the snapshots
export const VisualTestFormats: MtFileIconStory = {
  name: "Render formats",
  render: () => ({
    components: { MtFileIcon: meta.component! },
    setup() {
      return { formats: ["txt", "pdf", "doc", "docx", "xls", "xlsx", "mov", "zip", "rar"] };
    },
    template: `
      <div style="display: flex; flex-wrap: wrap; gap: 8px;">
        <mt-file-icon v-for="format in formats" :key="format" :format="format" />
      </div>`,
  }),
};

export const VisualTestFormatsDark: MtFileIconStory = {
  ...VisualTestFormats,
  name: "Render formats in dark mode",
  globals: { theme: "dark" },
};

export const VisualTestSizes: MtFileIconStory = {
  ...Sizes,
  name: "Render sizes",
};

export const VisualTestFluid: MtFileIconStory = {
  ...Fluid,
  name: "Render fluid sizes",
};

// Parents that take their width from their content, where a fluid icon falls back to the default size
export const VisualTestFluidWithoutParentWidth: MtFileIconStory = {
  name: "Render fluid size in parents without a width",
  render: () => ({
    components: { MtFileIcon: meta.component! },
    setup() {
      return {
        parents: [
          { display: "inline-flex" },
          { display: "inline-block" },
          { display: "inline-grid" },
          { float: "left" },
        ],
      };
    },
    template: `
      <div style="display: flex; gap: 8px; align-items: flex-start;">
        <div v-for="(parent, index) in parents" :key="index">
          <div :style="parent">
            <mt-file-icon size="fluid" file-name="invoice.pdf" />
          </div>
        </div>
      </div>`,
  }),
  play: async ({ canvasElement }) => {
    const icons = canvasElement.querySelectorAll<HTMLElement>(".mt-file-icon");

    expect(icons).toHaveLength(4);
    icons.forEach((icon) => expect(icon.offsetWidth).toBe(36));
  },
};

export const VisualTestLongFormats: MtFileIconStory = {
  name: "Render long formats",
  render: () => ({
    components: { MtFileIcon: meta.component! },
    setup() {
      return { formats: ["pptx", "webm", "woff2", "numbers", "sketch"] };
    },
    template: `
      <div style="display: flex; flex-wrap: wrap; gap: 8px; align-items: center;">
        <mt-file-icon v-for="format in formats" :key="format" :format="format" />
        <mt-file-icon v-for="format in formats" :key="format + '-large'" :format="format" :size="96" />
      </div>`,
  }),
};
