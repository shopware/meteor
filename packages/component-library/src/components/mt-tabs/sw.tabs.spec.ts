import { flushPromises, mount } from "@vue/test-utils";
import MtTabs from "./mt-tabs.vue";

async function createWrapper(customOptions = {}, props = {}) {
  return mount(MtTabs, {
    props: {
      items: [
        {
          name: "foo",
          label: "Foo",
        },
        {
          name: "bar",
          label: "Bar",
        },
      ],
      ...props,
    },
    global: {
      stubs: {
        "mt-icon": true,
      },
      mocks: {
        $device: {
          onResize: () => {},
          removeResizeListener: () => {},
        },
      },
    },
    ...customOptions,
  });
}

describe("src/app/component/navigation/mt-tabs", () => {
  let wrapper: undefined | Awaited<ReturnType<typeof createWrapper>>;

  afterEach(() => {
    if (wrapper) {
      wrapper.unmount();
    }
  });

  it("should be a Vue.JS component", async () => {
    wrapper = await createWrapper();
    expect(wrapper.vm).toBeTruthy();
  });

  it("should pass attributes to the tab list", async () => {
    wrapper = await createWrapper({
      attrs: {
        class: "custom-tabs",
        "data-test-id": "tabs",
      },
    });

    const tabList = wrapper.get('[role="tablist"]');

    expect(tabList.classes()).toContain("custom-tabs");
    expect(tabList.attributes("data-test-id")).toBe("tabs");
  });

  it("should emit on clicked tab", async () => {
    wrapper = await createWrapper();

    await wrapper.find(".mt-tabs__item[data-item-name=bar]").trigger("click");

    expect(wrapper.emitted("new-item-active")?.[0]).toStrictEqual(["bar"]);
  });

  it("should emit on clicked vertical tab", async () => {
    wrapper = await createWrapper(undefined, {
      vertical: true,
    });

    await wrapper.find(".mt-tabs__item[data-item-name=bar]").trigger("click");

    expect(wrapper.emitted("new-item-active")?.[0]).toStrictEqual(["bar"]);
  });

  describe("default-item prop watcher", () => {
    it("should set active item on mount when default-item is provided", async () => {
      wrapper = await createWrapper(undefined, {
        defaultItem: "bar",
      });

      expect(wrapper.vm.activeItemName).toBe("bar");
      expect(wrapper.find('.mt-tabs__item[data-item-name="bar"]').classes()).toContain(
        "mt-tabs__item--active",
      );
    });

    it("should update active item when default-item prop changes", async () => {
      wrapper = await createWrapper(undefined, {
        defaultItem: "foo",
      });

      // Initially should be set to foo
      expect(wrapper.vm.activeItemName).toBe("foo");
      expect(wrapper.find('.mt-tabs__item[data-item-name="foo"]').classes()).toContain(
        "mt-tabs__item--active",
      );

      // Change defaultItem prop
      await wrapper.setProps({ defaultItem: "bar" });
      await wrapper.vm.$nextTick();

      // Should now be set to bar
      expect(wrapper.vm.activeItemName).toBe("bar");
      expect(wrapper.find('.mt-tabs__item[data-item-name="bar"]').classes()).toContain(
        "mt-tabs__item--active",
      );
      expect(wrapper.find('.mt-tabs__item[data-item-name="foo"]').classes()).not.toContain(
        "mt-tabs__item--active",
      );
    });
  });

  it("should render when the active item is added after mount", async () => {
    wrapper = await createWrapper(undefined, {
      defaultItem: "baz",
    });

    await wrapper.setProps({
      items: [
        { name: "foo", label: "Foo" },
        { name: "baz", label: "Baz" },
      ],
    });

    expect(wrapper.find('.mt-tabs__item[data-item-name="baz"]').classes()).toContain(
      "mt-tabs__item--active",
    );

    await flushPromises();

    expect(wrapper.vm.activeDomItem).toBe(
      wrapper.find('.mt-tabs__item[data-item-name="baz"]').element,
    );
  });

  describe("more menu", () => {
    const tabNames = () =>
      wrapper!
        .findAll(".mt-tabs__item[data-priority-plus]")
        .map((tab) => tab.attributes("data-item-name"));

    const moreButton = () => wrapper!.findComponent({ name: "MtContextButton" });

    let widthPerCharacter = 10;

    beforeEach(() => {
      widthPerCharacter = 10;

      // jsdom has no layout: the tab list is 500px wide and every tab takes 10px per character
      vi.spyOn(HTMLElement.prototype, "offsetWidth", "get").mockImplementation(function (
        this: HTMLElement,
      ) {
        if (this.getAttribute("role") === "tablist") return 500;
        if (this.hasAttribute("data-priority-plus")) {
          return (this.dataset.text ?? "").length * widthPerCharacter;
        }

        return 0;
      });

      const getComputedStyle = window.getComputedStyle.bind(window);
      vi.spyOn(window, "getComputedStyle").mockImplementation((element, pseudoElement) => {
        return new Proxy(getComputedStyle(element, pseudoElement), {
          get(styles, property) {
            if (property === "marginLeft" || property === "marginRight") return "0px";

            const value = Reflect.get(styles, property);
            return typeof value === "function" ? value.bind(styles) : value;
          },
        });
      });
    });

    afterEach(() => {
      vi.restoreAllMocks();
      Reflect.deleteProperty(document, "fonts");
    });

    const longItems = [
      { name: "general", label: "General settings" },
      { name: "products", label: "Products overview" },
      { name: "theme", label: "Theme configuration" },
      { name: "analytics", label: "Analytics dashboard" },
    ];

    const shortItems = [
      { name: "general", label: "General" },
      { name: "products", label: "Products" },
      { name: "theme", label: "Theme" },
      { name: "analytics", label: "Analytics" },
    ];

    it("should move tabs that do not fit into the more menu", async () => {
      wrapper = await createWrapper({ attachTo: document.body }, { items: longItems });
      await flushPromises();

      expect(tabNames()).toEqual(["general"]);
      expect(moreButton().exists()).toBe(true);
    });

    it("should show all tabs again when shorter labels fit after the items change", async () => {
      wrapper = await createWrapper({ attachTo: document.body }, { items: longItems });
      await flushPromises();

      await wrapper.setProps({ items: shortItems });
      await flushPromises();

      expect(tabNames()).toEqual(["general", "products", "theme", "analytics"]);
      expect(moreButton().exists()).toBe(false);
    });

    it("should move tabs into the more menu when longer labels no longer fit after the items change", async () => {
      wrapper = await createWrapper({ attachTo: document.body }, { items: shortItems });
      await flushPromises();

      expect(tabNames()).toEqual(["general", "products", "theme", "analytics"]);

      await wrapper.setProps({ items: longItems });
      await flushPromises();

      expect(tabNames()).toEqual(["general"]);
      expect(moreButton().exists()).toBe(true);
    });

    it("should show all tabs when the list gets shorter", async () => {
      wrapper = await createWrapper({ attachTo: document.body }, { items: longItems });
      await flushPromises();

      await wrapper.setProps({ items: longItems.slice(0, 2) });
      await flushPromises();

      expect(tabNames()).toEqual(["general", "products"]);
      expect(moreButton().exists()).toBe(false);
    });

    it("should measure the tabs again when a web font finishes loading", async () => {
      // jsdom does not implement the font loading API
      const fonts = new EventTarget();
      Object.defineProperty(document, "fonts", { value: fonts, configurable: true });

      wrapper = await createWrapper({ attachTo: document.body }, { items: shortItems });
      await flushPromises();

      expect(tabNames()).toEqual(["general", "products", "theme", "analytics"]);

      // The web font is wider than the fallback font the tabs were measured with
      widthPerCharacter = 20;
      fonts.dispatchEvent(new Event("loadingdone"));
      await flushPromises();

      expect(tabNames()).toEqual(["general"]);
      expect(moreButton().exists()).toBe(true);
    });

    it("should stop listening for loaded fonts after the unmount", async () => {
      const fonts = new EventTarget();
      const removeEventListener = vi.spyOn(fonts, "removeEventListener");
      Object.defineProperty(document, "fonts", { value: fonts, configurable: true });

      wrapper = await createWrapper({ attachTo: document.body }, { items: shortItems });
      await flushPromises();

      wrapper.unmount();
      wrapper = undefined;

      expect(removeEventListener).toHaveBeenCalledWith("loadingdone", expect.any(Function));
    });
  });
});
