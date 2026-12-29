import { within, expect, userEvent, waitFor } from "@storybook/test";

import meta, { Mobile, type MtAppHeaderMeta, type MtAppHeaderStory } from "./mt-app-header.stories";

export default {
  ...meta,
  title: "Components/App Header/Interaction tests",
  tags: ["!autodocs"],
} as MtAppHeaderMeta;

export const VisualTestDefault: MtAppHeaderStory = {
  name: "Render the slots around the navigation",
  args: {
    breakpoint: 0,
  },
};

export const VisualTestMobileOpen: MtAppHeaderStory = {
  ...Mobile,
  name: "Open the drawer",
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const body = within(document.body);

    await userEvent.click(await canvas.findByRole("button", { name: "Toggle Navigation" }));

    const drawer = await body.findByRole("dialog", { name: "Navigation" });
    await waitFor(async () => {
      await expect(drawer).toBeVisible();
    });
  },
};
