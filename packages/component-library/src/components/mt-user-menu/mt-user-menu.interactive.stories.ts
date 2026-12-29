import { userEvent, within } from "@storybook/test";

import meta, { type MtUserMenuMeta, type MtUserMenuStory } from "./mt-user-menu.stories";

export default {
  ...meta,
  title: "Components/User Menu/Interaction tests",
  tags: ["!autodocs"],
} as MtUserMenuMeta;

async function openMenu(canvasElement: HTMLElement) {
  const canvas = within(canvasElement);

  await userEvent.click(canvas.getByRole("button", { name: "Jane Doe Administrator" }));

  // The menu is rendered at the end of the document, outside the canvas
  return within(document.body).findByRole("menu");
}

export const VisualTestDefault: MtUserMenuStory = {
  name: "Render user menu with name and subheading",
};

export const VisualTestOpenMenu: MtUserMenuStory = {
  name: "Open the user menu",
  play: async ({ canvasElement }) => {
    await openMenu(canvasElement);
  },
};
