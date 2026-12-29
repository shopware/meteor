import { expect, waitFor, within } from "@storybook/test";
import MtContentHeader from "./mt-content-header.vue";
import MtPage from "../mt-page/mt-page.vue";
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
  name: "Render heading, actions and information",
};

export const VisualTestNarrow: MtContentHeaderStory = {
  name: "Wrap the actions below the heading when narrow",
  decorators: [() => ({ template: '<div style="width: 320px;"><story /></div>' })],
};

export const TestHidesCurrentCrumbOfPage: MtContentHeaderStory = {
  name: "Hides the current page in the breadcrumb while the heading is on screen",
  render: () => ({
    components: { MtContentHeader, MtPage },
    template: `
      <div style="height: 320px;">
        <mt-page :breadcrumbs="[{ label: 'Products', to: '#' }, { label: 'Running shoes' }]">
          <mt-content-header heading="Running shoes" />
          <p style="height: 1000px;">The description of the product.</p>
        </mt-page>
      </div>`,
  }),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const crumb = within(canvas.getByRole("navigation", { name: "Breadcrumb" })).getByText(
      "Running shoes",
    );

    await waitFor(async () => {
      await expect(crumb).not.toBeVisible();
    });

    canvas.getByText("The description of the product.").scrollIntoView({ block: "end" });

    await waitFor(async () => {
      await expect(crumb).toBeVisible();
    });
  },
};
