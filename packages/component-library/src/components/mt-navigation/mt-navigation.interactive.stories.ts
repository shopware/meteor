import { userEvent, within } from "@storybook/test";
import { waitUntil } from "@/_internal/test-helper";

import meta, {
  Horizontal,
  Sections,
  type MtNavigationMeta,
  type MtNavigationStory,
} from "./mt-navigation.stories";

export default {
  ...meta,
  title: "Components/Navigation/Interaction tests",
  tags: ["!autodocs"],
} as MtNavigationMeta;

export const VisualTestSections: MtNavigationStory = {
  ...Sections,
  name: "Render sections with headings",
};

export const VisualTestActiveRoute: MtNavigationStory = {
  name: "Open the branch of the active row",
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);

    // The story starts on product.index, which sits below Products
    await waitUntil(() => canvas.getByText("Overview").checkVisibility());
  },
};

export const VisualTestExpandBranch: MtNavigationStory = {
  name: "Expand a branch by clicking its row",
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);

    await userEvent.click(canvas.getByRole("button", { name: "Content" }));

    await waitUntil(() => canvas.getByText("Media").checkVisibility());
  },
};

export const VisualTestNavigate: MtNavigationStory = {
  name: "Move the active state to the clicked row",
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);

    await userEvent.click(canvas.getByRole("link", { name: "Orders" }));

    // The branch that held the previous page closes once nothing inside it is active
    await waitUntil(() => !canvas.getByText("Overview").checkVisibility());
  },
};

export const VisualTestHorizontalPanel: MtNavigationStory = {
  ...Horizontal,
  name: "Open the panel of a horizontal navigation",
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);

    await userEvent.click(canvas.getByRole("button", { name: "Products" }));

    // The panel is rendered at the end of the document, outside the canvas
    const link = await within(document.body).findByRole("link", { name: "Categories" });
    await waitUntil(() => link.checkVisibility());
  },
};
