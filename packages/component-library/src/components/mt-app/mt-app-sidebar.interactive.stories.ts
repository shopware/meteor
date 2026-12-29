import { within, expect, waitFor } from "@storybook/test";

import meta, { type MtAppSidebarMeta, type MtAppSidebarStory } from "./mt-app-sidebar.stories";
import MtAppSidebar from "./mt-app-sidebar.vue";
import { demoLinkComponent, demoSections } from "./_mocks/demo-navigation";

export default {
  ...meta,
  title: "Components/App Sidebar/Interaction tests",
  tags: ["!autodocs"],
} as MtAppSidebarMeta;

export const VisualTestDefault: MtAppSidebarStory = {
  name: "Render the slots around the navigation",
};

export const TestKeepsHeaderAndFooterVisibleWhileScrolling: MtAppSidebarStory = {
  name: "Keeps the header and the footer visible while the navigation scrolls",
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const viewport = canvasElement.querySelector<HTMLElement>(
      ".mt-app-sidebar__body .mt-scroll-area__viewport",
    );
    if (!viewport) throw new Error("Navigation viewport not found");

    await expect(viewport.scrollHeight).toBeGreaterThan(viewport.clientHeight);

    viewport.scrollTop = viewport.scrollHeight;

    await waitFor(async () => {
      await expect(viewport.scrollTop).toBeGreaterThan(0);
    });

    await expect(canvas.getByText("Demo shop")).toBeVisible();
    await expect(canvas.getByRole("button", { name: "Jane Doe Administrator" })).toBeVisible();
    await expect(canvas.getByRole("link", { name: "Settings" })).toBeVisible();
  },
};

export const TestKeepsWidthNextToWideContent: MtAppSidebarStory = {
  name: "Keeps its width next to wide content",
  render: () => ({
    components: { MtAppSidebar },
    setup: () => ({ sections: demoSections, linkComponent: demoLinkComponent }),
    template: `
<div style="height: 480px; display: flex;">
  <mt-app-sidebar :sections="sections" :link-component="linkComponent" />

  <div style="min-width: 2000px;">Wide content</div>
</div>`,
  }),
  play: async ({ canvasElement }) => {
    const sidebar = canvasElement.querySelector<HTMLElement>(".mt-app-sidebar");
    if (!sidebar) throw new Error("Sidebar not found");

    await expect(sidebar.getBoundingClientRect().width).toBe(320);
  },
};
