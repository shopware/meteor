import { expect, userEvent, waitFor, within } from "@storybook/test";
import { ref } from "vue";
import MtPage from "./mt-page.vue";

import meta, { WithPanels, type MtPageMeta, type MtPageStory } from "./mt-page.stories";

export default {
  ...meta,
  title: "Components/Page/Interaction tests",
  tags: ["!autodocs"],
} as MtPageMeta;

export const VisualTestWithPanels: MtPageStory = {
  ...WithPanels,
  name: "Render header, content and panels",
  args: {
    breakpoint: 0,
  },
};

export const VisualTestMobile: MtPageStory = {
  ...WithPanels,
  name: "Render the mobile header with the panel triggers",
  decorators: [() => ({ template: '<div style="width: 390px;"><story /></div>' })],
};

export const TestTextTakesTheFocus: MtPageStory = {
  name: "Takes the focus to scroll with the keyboard while the content has nothing that does",
  render: () => ({
    components: { MtPage },
    setup: () => ({ hasLink: ref(false) }),
    template: `
      <div style="height: 320px;">
        <mt-page :breadcrumbs="[{ label: 'Terms' }]">
          <p style="height: 1000px;">The terms of the shop.</p>
          <a v-if="hasLink" href="#">Contact</a>
        </mt-page>
        <button @click="hasLink = true">Add a link</button>
      </div>`,
  }),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const firstTabStop = async () => {
      (document.activeElement as HTMLElement | null)?.blur();
      await userEvent.tab();

      return document.activeElement;
    };

    await waitFor(async () => {
      await expect(await firstTabStop()).toContainElement(
        canvas.getByText("The terms of the shop."),
      );
    });

    await userEvent.click(canvas.getByRole("button", { name: "Add a link" }));

    await waitFor(async () => {
      await expect(await firstTabStop()).toBe(canvas.getByRole("link", { name: "Contact" }));
    });
  },
};
