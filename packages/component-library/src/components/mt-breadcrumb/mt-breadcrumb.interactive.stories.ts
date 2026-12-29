import { within, expect, userEvent, waitFor } from "@storybook/test";
import { nextTick, ref } from "vue";
import { defineStory } from "@/_internal/story-helper";
import MtBreadcrumb from "./mt-breadcrumb.vue";

import meta, {
  Collapsed,
  Default,
  LongLabel,
  Sizes,
  WithIcon,
  Wrap,
  type MtBreadcrumbMeta,
  type MtBreadcrumbStory,
} from "./mt-breadcrumb.stories";

export default {
  ...meta,
  title: "Components/Breadcrumb/Interaction tests",
  tags: ["!autodocs"],
} as MtBreadcrumbMeta;

export const VisualTestDefault: MtBreadcrumbStory = {
  ...Default,
  name: "Render default breadcrumb",
};

export const VisualTestSizes: MtBreadcrumbStory = {
  ...Sizes,
  name: "Render sizes",
};

export const VisualTestWithIcon: MtBreadcrumbStory = {
  ...WithIcon,
  name: "Render icons in both sizes",
};

// The mouse is set in `.storybook/test-runner.ts`.
export const VisualTestHoverLink: MtBreadcrumbStory = {
  ...Default,
  name: "Underline a hovered link",
};

export const VisualTestTruncatedLabel: MtBreadcrumbStory = {
  ...LongLabel,
  name: "Truncate a long label",
};

export const VisualTestCollapsed: MtBreadcrumbStory = {
  ...Collapsed,
  name: "Collapse middle crumbs on a narrow container",
};

export const VisualTestWrap: MtBreadcrumbStory = {
  ...Wrap,
  name: "Wrap crumbs on a narrow container",
};

export const TestCollapsedHidesMiddleCrumbs: MtBreadcrumbStory = {
  ...Collapsed,
  name: "Hides middle crumbs but keeps the root and the current page",
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);

    await waitFor(async () => {
      await expect(canvas.getByText("Catalog")).not.toBeVisible();
    });

    await expect(canvas.getByText("Home")).toBeVisible();
    await expect(canvas.getByText("Running shoes")).toBeVisible();
    await expect(canvas.getByRole("button", { name: /hidden level/ })).toBeVisible();
  },
};

export const VisualTestOverflowMenuOpen = defineStory<MtBreadcrumbMeta>(
  {
    name: "Open the overflow menu",
    play: async ({ canvasElement, screen }) => {
      const canvas = within(canvasElement);

      await userEvent.click(await canvas.findByRole("button", { name: /hidden level/ }));
      await screen.findByRole("menu");
    },
  },
  { from: Collapsed },
);

export const TestNewTrailDoesNotFade: MtBreadcrumbStory = {
  name: "Hides the current page of a new trail and its separator without fading them",
  render: () => ({
    components: { MtBreadcrumb },
    setup: () => ({ labels: ref(["Products", "Shoes", "Sneakers"]) }),
    template: `
      <mt-breadcrumb
        :items="labels.map((label) => ({ label, to: '#' }))"
        :show-current="false"
        link-as="a"
      />
      <button @click="labels.pop()">Go up a level</button>`,
  }),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const styleOf = (label: string) => getComputedStyle(canvas.getByText(label).closest("li")!);
    const lastSeparator = () => canvas.getAllByText("/").at(-1)!;

    // From here on, a change of the opacity would fade.
    await waitFor(async () => {
      await expect(styleOf("Sneakers").transitionProperty).toBe("opacity");
    });

    canvas.getByRole("button", { name: "Go up a level" }).click();
    await nextTick();

    await expect(styleOf("Shoes").opacity).toBe("0");
    await expect(getComputedStyle(lastSeparator()).opacity).toBe("0");
  },
};
