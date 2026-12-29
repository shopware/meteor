import { defineComponent, h, nextTick, ref } from "vue";
import { fireEvent, render, screen } from "@testing-library/vue";
import MtApp from "../mt-app/mt-app.vue";
import MtAppPanelTrigger from "../mt-app/mt-app-panel-trigger.vue";
import MtPanel from "./mt-panel.vue";
import {
  flushPromises,
  stubMatchMedia,
  stubPointerEvents,
} from "../mt-app/__tests__/app-test-utils";

async function renderSidebar(panel: string, data: Record<string, unknown> = {}) {
  const result = render({
    components: { MtApp, MtAppPanelTrigger, MtPanel },
    data: () => data,
    template: `
      <mt-app>
        <template #header><mt-app-panel-trigger panel="sidebar" /></template>
        <template #default><p>Main content</p></template>
        <template #sidebar>${panel}</template>
      </mt-app>
    `,
  });

  await flushPromises();

  return result;
}

function panelElement() {
  return document.querySelector<HTMLElement>(".mt-panel")!;
}

function panelWidth() {
  return panelElement().style.getPropertyValue("--mt-panel-width");
}

describe("mt-panel", () => {
  beforeEach(() => {
    stubMatchMedia(1440);
    stubPointerEvents();
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  describe("options", () => {
    it("names the panel's trigger and sets its icon, as written in a template", async () => {
      // ACT
      await renderSidebar(
        `<mt-panel label="Assistant" icon="regular-sparkles" closable><p>Tools</p></mt-panel>`,
      );

      // ASSERT
      const trigger = screen.getByRole("button", { name: "Toggle Assistant" });
      expect(trigger.querySelector(".icon--regular-sparkles")).toBeInTheDocument();
    });

    it("reports its options from inside another component", async () => {
      // ARRANGE
      stubMatchMedia(390);
      const AppAssistant = defineComponent({
        render: () => h(MtPanel, { label: "Assistant" }, () => h("p", "Tools")),
      });

      // ACT
      render({
        components: { MtApp, MtAppPanelTrigger, AppAssistant },
        template: `
          <mt-app>
            <template #header><mt-app-panel-trigger panel="sidebar" /></template>
            <template #default><p>Main content</p></template>
            <template #sidebar><AppAssistant /></template>
          </mt-app>
        `,
      });
      await nextTick();
      await nextTick();

      // ASSERT
      expect(screen.getByRole("button", { name: "Toggle Assistant" })).toBeInTheDocument();
    });
  });

  describe("resizing", () => {
    it("tells assistive technology what its resize handle does", async () => {
      // ACT
      await renderSidebar(`<mt-panel resizable :min-width="200"><p>Tools</p></mt-panel>`);

      // ASSERT
      const handle = screen.getByRole("separator", { name: "Resize Sidebar" });
      expect(handle).toHaveAttribute("aria-orientation", "vertical");
      expect(handle).toHaveAttribute("aria-controls", panelElement().id);
      expect(handle).toHaveAttribute("aria-valuemin", "200");
    });

    it("has no resize handle in the mobile layout", async () => {
      // ARRANGE
      stubMatchMedia(390);

      // ACT
      await renderSidebar(`<mt-panel resizable><p>Tools</p></mt-panel>`);

      // ASSERT
      expect(screen.queryByRole("separator", { hidden: true })).not.toBeInTheDocument();
    });

    it("resizes with the keyboard", async () => {
      // ARRANGE
      const maxWidth = ref(400);
      await renderSidebar(
        `<mt-panel resizable :width="300" :min-width="200" :max-width="maxWidth"><p>Tools</p></mt-panel>`,
        { maxWidth },
      );
      const handle = screen.getByRole("separator");

      // ACT: the sidebar's handle is on its start edge, so the left arrow makes it wider
      await fireEvent.keyDown(handle, { key: "ArrowLeft" });

      // ASSERT
      expect(panelWidth()).toBe("310px");

      // ACT
      await fireEvent.keyDown(handle, { key: "Home" });

      // ASSERT
      expect(panelWidth()).toBe("200px");

      // ACT
      await fireEvent.keyDown(handle, { key: "End" });

      // ASSERT
      expect(panelWidth()).toBe("400px");

      // ACT: a panel never takes more than half of the layout
      maxWidth.value = 800;
      await nextTick();
      await fireEvent.keyDown(handle, { key: "End" });

      // ASSERT
      expect(panelWidth()).toBe(`${window.innerWidth / 2}px`);
    });

    it("leaves the width to the app with v-model:width", async () => {
      // ARRANGE
      const onUpdate = vi.fn();
      await renderSidebar(
        `<mt-panel resizable :width="300" @update:width="onUpdate"><p>Tools</p></mt-panel>`,
        { onUpdate },
      );

      // ACT
      await fireEvent.keyDown(screen.getByRole("separator"), { key: "ArrowLeft" });

      // ASSERT
      expect(onUpdate).toHaveBeenLastCalledWith(310);
    });

    it("keeps the width after a click on the handle", async () => {
      // ARRANGE
      await renderSidebar(`<mt-panel resizable><p>Tools</p></mt-panel>`);
      const handle = screen.getByRole("separator");

      // ACT
      await fireEvent.pointerDown(handle, { button: 0, clientX: 500 });
      await fireEvent.pointerUp(handle, { clientX: 500 });

      // ASSERT
      expect(panelWidth()).toBe("320px");
    });

    it("returns to its starting width on double click", async () => {
      // ARRANGE
      await renderSidebar(`<mt-panel resizable :width="300"><p>Tools</p></mt-panel>`);
      const handle = screen.getByRole("separator");
      await fireEvent.keyDown(handle, { key: "ArrowLeft" });

      // ACT
      await fireEvent.dblClick(handle);

      // ASSERT
      expect(panelWidth()).toBe("300px");
    });

    it("has its default width until it is resized", async () => {
      // ACT
      await renderSidebar(`<mt-panel resizable :default-width="400"><p>Tools</p></mt-panel>`);

      // ASSERT
      expect(panelWidth()).toBe("400px");
    });

    it("returns a width the app keeps to the default width on double click", async () => {
      // ARRANGE
      const onUpdate = vi.fn();
      await renderSidebar(
        `<mt-panel resizable :default-width="400" :width="300" @update:width="onUpdate"><p>Tools</p></mt-panel>`,
        { onUpdate },
      );

      // ACT
      await fireEvent.dblClick(screen.getByRole("separator"));

      // ASSERT
      expect(onUpdate).toHaveBeenLastCalledWith(400);
    });
  });
});
