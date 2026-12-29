import { ref } from "vue";
import { createPanelState } from "./panel-controller";

type Place = "navigation" | "sidebar";

function setup(options: { isDrawer?: boolean; unavailable?: Place[]; empty?: Place[] } = {}) {
  return createPanelState<Place>({
    isDrawer: ref(options.isDrawer ?? false),
    hasContent: (place) => !options.empty?.includes(place),
    canOpenDrawer: (place) => !options.unavailable?.includes(place),
    startsOpen: () => undefined,
  });
}

describe("createPanelState", () => {
  describe("next to the content", () => {
    it("starts a panel with its own state when its place was closed while empty", () => {
      // ARRANGE
      const panels = setup({ empty: ["sidebar"] });
      const open = ref(true);
      panels.close("sidebar");

      // ACT
      panels.registerPanelOpen("sidebar", open);

      // ASSERT
      expect(open.value).toBe(true);
    });
  });

  describe("as drawers", () => {
    it("doesn't open the drawer of an unavailable panel", () => {
      // ARRANGE
      const panels = setup({ isDrawer: true, unavailable: ["navigation"] });

      // ACT
      panels.open("navigation");

      // ASSERT
      expect(panels.isOpen("navigation")).toBe(false);
    });
  });
});
