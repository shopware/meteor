// Separate from mt-floating-ui.spec.ts because vi.mock is file-wide: these
// tests mock @floating-ui/dom, while the tests over there need the real one.
import { mount } from "@vue/test-utils";
import flushPromises from "flush-promises";
import type { ComputePositionConfig, ComputePositionReturn, Middleware } from "@floating-ui/dom";

const computePositionMock = vi.hoisted(() =>
  vi.fn(
    (
      _reference: unknown,
      _floating: unknown,
      _config?: Partial<ComputePositionConfig>,
    ): Promise<Partial<ComputePositionReturn>> =>
      Promise.resolve({
        x: 0,
        y: 0,
        placement: "bottom-start",
        strategy: "fixed",
        middlewareData: {},
      }),
  ),
);

vi.mock("@floating-ui/dom", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@floating-ui/dom")>();

  return {
    ...actual,
    computePosition: computePositionMock,
    autoUpdate: (
      _reference: unknown,
      _floating: unknown,
      update: () => void,
      _options: unknown,
    ) => {
      update();
      return () => {};
    },
  };
});

import MtFloatingUi from "./mt-floating-ui.vue";

global.ResizeObserver = class ResizeObserver {
  observe() {}
  unobserve() {}
  disconnect() {}
};

// jsdom measures every element as 0×0, and a zero-area reference counts as
// hidden — so give the trigger a size wherever the reference must be measurable.
function giveTriggerASize(wrapper: ReturnType<typeof createWrapper>) {
  const trigger = wrapper.find(".mt-floating-ui__trigger").element as HTMLElement;

  trigger.getBoundingClientRect = vi.fn(() => ({
    width: 200,
    height: 40,
    top: 100,
    left: 50,
    bottom: 140,
    right: 250,
    x: 50,
    y: 100,
    toJSON: vi.fn(),
  }));
}

function createWrapper(props: Record<string, unknown> = {}) {
  const appWrapper = document.createElement("div");
  appWrapper.setAttribute("id", "appWrapper");
  document.body.appendChild(appWrapper);

  return mount(MtFloatingUi, {
    attachTo: appWrapper,
    slots: {
      trigger: `<div id="triggerSlotContent">Trigger</div>`,
      default: `<div id="defaultSlotContent">Content</div>`,
    },
    props: {
      isOpened: false,
      ...props,
    },
  });
}

async function openAndGetConfig(props: Record<string, unknown> = {}, measurable = true) {
  const wrapper = createWrapper(props);

  if (measurable) {
    giveTriggerASize(wrapper);
  }

  await wrapper.setProps({ isOpened: true });
  await flushPromises();

  expect(computePositionMock).toHaveBeenCalled();
  const config = computePositionMock.mock.calls.at(-1)![2] as ComputePositionConfig;
  expect(config).toBeDefined();

  return { wrapper, config };
}

function middlewareNames(config: ComputePositionConfig): string[] {
  return (config.middleware ?? []).filter(Boolean).map((m) => (m as Middleware).name);
}

describe("mt-floating-ui positioning config", () => {
  beforeEach(() => {
    computePositionMock.mockClear();
    document.body.innerHTML = "";
  });

  it("includes the hide middleware so the content vanishes with its reference", async () => {
    const { wrapper, config } = await openAndGetConfig();

    expect(middlewareNames(config)).toContain("hide");

    wrapper.unmount();
  });

  it("keeps the default middleware when the consumer supplies its own", async () => {
    const consumerMiddleware: Middleware = {
      name: "consumerMiddleware",
      fn: () => ({}),
    };

    const { wrapper, config } = await openAndGetConfig({
      floatingUiOptions: { middleware: [consumerMiddleware] },
    });

    const names = middlewareNames(config);
    expect(names).toContain("consumerMiddleware");
    expect(names).toEqual(expect.arrayContaining(["offset", "flip", "size", "hide"]));

    wrapper.unmount();
  });

  it("still applies consumer placement overrides", async () => {
    const { wrapper, config } = await openAndGetConfig({
      floatingUiOptions: { placement: "top-end" },
    });

    expect(config.placement).toBe("top-end");

    wrapper.unmount();
  });

  it("positions and sizes constrained content against the viewport", async () => {
    const { computePosition, platform } =
      await vi.importActual<typeof import("@floating-ui/dom")>("@floating-ui/dom");
    const wrapper = createWrapper({ constrainToViewport: true });
    const reference = wrapper.get(".mt-floating-ui__trigger").element;
    const getClippingRect = vi.fn<typeof platform.getClippingRect>(({ element }) =>
      // The reference sits in a scroll container; the teleported content does not.
      element === reference
        ? { x: 50, y: 40, width: 240, height: 180 }
        : { x: 0, y: 0, width: 800, height: 600 },
    );

    computePositionMock.mockImplementationOnce((anchor, floating, config) =>
      computePosition(anchor as HTMLElement, floating as HTMLElement, {
        ...config,
        platform: {
          ...platform,
          convertOffsetParentRelativeRectToViewportRelativeRect: ({ rect }) => rect,
          getElementRects: () => ({
            reference: { x: 220, y: 180, width: 40, height: 20 },
            floating: { x: 0, y: 0, width: 320, height: 160 },
          }),
          getClippingRect,
          getDimensions: () => ({ width: 320, height: 160 }),
        },
      }),
    );

    await wrapper.setProps({ isOpened: true });
    await flushPromises();

    const middleware = computePositionMock.mock.calls[0]?.[2]?.middleware ?? [];
    const middlewareOptions = (name: string) =>
      middleware.find(
        (entry): entry is Middleware =>
          entry !== false && entry != null && typeof entry === "object" && entry.name === name,
      )?.options;

    // No `boundary` override: it stays Floating UI's default, the clipping
    // ancestors of the element the overflow is checked for.
    for (const name of ["flip", "shift", "size"]) {
      expect(middlewareOptions(name)).toMatchObject({ rootBoundary: "viewport", padding: 16 });
      expect(middlewareOptions(name)).not.toHaveProperty("boundary");
    }

    // flip, shift and size check the overflow of the teleported content, so the
    // scroll container of the reference never limits them. Only `hide` asks for
    // the clipping rect of the reference.
    const content = document.querySelector<HTMLElement>(".mt-floating-ui__content")!;
    const clippingRectRequests = getClippingRect.mock.calls.map(([request]) => request);
    expect(clippingRectRequests.filter(({ element }) => element === content)).toHaveLength(3);
    expect(clippingRectRequests.filter(({ element }) => element === reference)).toHaveLength(1);
    for (const request of clippingRectRequests) {
      expect(request).toMatchObject({ boundary: "clippingAncestors", rootBoundary: "viewport" });
    }

    expect(content.classList.contains("mt-floating-ui--top")).toBe(true);
    expect(content.style.left).toBe("220px");
    expect(content.style.getPropertyValue("--mt-floating-ui-max-width")).toBe("768px");
    expect(content.style.getPropertyValue("--mt-floating-ui-max-height")).toBe("378px");

    wrapper.unmount();
  });

  describe("content markup", () => {
    // Test utils replace `<transition>` with a stub element by default; render
    // the real one to see the children the content has in the browser.
    async function openWithRealTransition(props: Record<string, unknown>) {
      const wrapper = mount(MtFloatingUi, {
        attachTo: document.body,
        global: { stubs: { transition: false } },
        slots: {
          trigger: `<div id="triggerSlotContent">Trigger</div>`,
          default: `<div id="defaultSlotContent">Content</div>`,
        },
        props: { isOpened: true, ...props },
      });
      await flushPromises();

      return { wrapper, content: document.querySelector<HTMLElement>(".mt-floating-ui__content")! };
    }

    it("renders the slot root as a direct child of constrained content", async () => {
      const { wrapper, content } = await openWithRealTransition({
        constrainToViewport: true,
        showArrow: true,
      });

      // The styles make every child of constrained content except the arrow the
      // scroll container. That has to be the slot root itself: a wrapper around
      // it would clip its box-shadow and outline.
      expect(content.classList.contains("mt-floating-ui__content--constrained")).toBe(true);
      expect([...content.children].map((child) => child.id || child.className)).toEqual([
        "mt-floating-ui__arrow",
        "defaultSlotContent",
      ]);

      wrapper.unmount();
    });

    it("does not mark the content as constrained by default", async () => {
      const { wrapper, content } = await openWithRealTransition({});

      expect(content.classList.contains("mt-floating-ui__content--constrained")).toBe(false);
      expect([...content.children].map((child) => child.id)).toEqual(["defaultSlotContent"]);

      wrapper.unmount();
    });
  });

  describe("with a teleport target that hides its overflow", () => {
    // jsdom has no layout and does not load the component styles, so provide
    // what Floating UI reads to find and measure the clipping ancestors of the
    // content: its fixed position, the viewport size and the target's box.
    let contentStyles: HTMLStyleElement;

    function giveBox(
      element: Element,
      box: { x: number; y: number; width: number; height: number },
    ) {
      element.getBoundingClientRect = () => new DOMRect(box.x, box.y, box.width, box.height);
      Object.defineProperties(element, {
        clientWidth: { configurable: true, value: box.width },
        clientHeight: { configurable: true, value: box.height },
      });
    }

    async function openInTarget(targetStyles: string) {
      const { computePosition, platform } =
        await vi.importActual<typeof import("@floating-ui/dom")>("@floating-ui/dom");

      const target = document.createElement("div");
      target.style.cssText = targetStyles;
      document.body.appendChild(target);
      giveBox(target, { x: 100, y: 100, width: 600, height: 300 });

      const wrapper = createWrapper({ constrainToViewport: true, teleportTarget: target });

      // Everything but the clipping rect is stubbed as in the viewport test
      // above; `getClippingRect` is the real one.
      computePositionMock.mockImplementationOnce((anchor, floating, config) =>
        computePosition(anchor as HTMLElement, floating as HTMLElement, {
          ...config,
          platform: {
            ...platform,
            convertOffsetParentRelativeRectToViewportRelativeRect: ({ rect }) => rect,
            getElementRects: () => ({
              reference: { x: 220, y: 180, width: 40, height: 20 },
              floating: { x: 0, y: 0, width: 320, height: 160 },
            }),
            getDimensions: () => ({ width: 320, height: 160 }),
          },
        }),
      );

      await wrapper.setProps({ isOpened: true });
      await flushPromises();

      const content = target.querySelector<HTMLElement>(".mt-floating-ui__content")!;
      expect(content).not.toBeNull();

      return { wrapper, content };
    }

    beforeEach(() => {
      contentStyles = document.createElement("style");
      contentStyles.textContent = ".mt-floating-ui__content { position: fixed; }";
      document.head.appendChild(contentStyles);
      giveBox(document.documentElement, { x: 0, y: 0, width: 800, height: 600 });
    });

    afterEach(() => {
      contentStyles.remove();
      Reflect.deleteProperty(document.documentElement, "getBoundingClientRect");
      Reflect.deleteProperty(document.documentElement, "clientWidth");
      Reflect.deleteProperty(document.documentElement, "clientHeight");
    });

    it("sizes constrained content to the area a clipping target leaves visible", async () => {
      // The transform makes the target the containing block of the fixed
      // content, so its hidden overflow clips the content.
      const { wrapper, content } = await openInTarget("overflow: hidden; transform: scale(1);");

      // 600×300 target at 100/100 minus 16px padding, content placed at 220/206.
      expect(content.style.left).toBe("220px");
      expect(content.style.top).toBe("206px");
      expect(content.style.getPropertyValue("--mt-floating-ui-max-width")).toBe("568px");
      expect(content.style.getPropertyValue("--mt-floating-ui-max-height")).toBe("178px");

      wrapper.unmount();
    });

    it("sizes constrained content against the viewport when the target does not clip it", async () => {
      // Without a transform the fixed content is not clipped by the target's
      // hidden overflow, as with `.mt-modal`.
      const { wrapper, content } = await openInTarget("overflow: hidden;");

      expect(content.style.left).toBe("220px");
      expect(content.style.top).toBe("206px");
      expect(content.style.getPropertyValue("--mt-floating-ui-max-width")).toBe("768px");
      expect(content.style.getPropertyValue("--mt-floating-ui-max-height")).toBe("378px");

      wrapper.unmount();
    });
  });

  it("positions the content again when an ancestor has finished a transform transition", async () => {
    const ancestor = document.createElement("div");
    document.body.appendChild(ancestor);

    const wrapper = mount(MtFloatingUi, {
      attachTo: ancestor,
      slots: {
        trigger: `<div id="triggerSlotContent">Trigger</div>`,
        default: `<div id="defaultSlotContent">Content</div>`,
      },
      props: { isOpened: true },
    });
    await flushPromises();

    const transitionEnd = (propertyName: string) =>
      Object.assign(new Event("transitionend", { bubbles: true }), { propertyName });

    computePositionMock.mockClear();

    // Neither a transition that leaves the position alone nor one of the
    // trigger's own children moves the reference.
    ancestor.dispatchEvent(transitionEnd("opacity"));
    wrapper.get("#triggerSlotContent").element.dispatchEvent(transitionEnd("scale"));
    await flushPromises();
    expect(computePositionMock).not.toHaveBeenCalled();

    ancestor.dispatchEvent(transitionEnd("scale"));
    await flushPromises();
    expect(computePositionMock).toHaveBeenCalledTimes(1);

    await wrapper.setProps({ isOpened: false });
    computePositionMock.mockClear();

    ancestor.dispatchEvent(transitionEnd("scale"));
    await flushPromises();
    expect(computePositionMock).not.toHaveBeenCalled();

    wrapper.unmount();
  });

  it("stops listening for ancestor transitions when the content closes or the component unmounts", async () => {
    const addListener = vi.spyOn(document, "addEventListener");
    const removeListener = vi.spyOn(document, "removeEventListener");

    const wrapper = createWrapper({ isOpened: true });
    await flushPromises();

    // A listener only comes off the document when it is removed with the
    // function and the capture flag it was added with.
    const registration = addListener.mock.calls.find(([type]) => type === "transitionend");
    expect(registration).toEqual(["transitionend", expect.any(Function), true]);

    removeListener.mockClear();
    await wrapper.setProps({ isOpened: false });
    expect(removeListener).toHaveBeenCalledWith(...registration!);

    await wrapper.setProps({ isOpened: true });
    await flushPromises();
    removeListener.mockClear();
    wrapper.unmount();
    expect(removeListener).toHaveBeenCalledWith(...registration!);

    addListener.mockRestore();
    removeListener.mockRestore();
  });

  it("hides the content when the reference is fully clipped", async () => {
    computePositionMock.mockResolvedValue({
      x: 10,
      y: 20,
      placement: "bottom-start",
      strategy: "fixed",
      middlewareData: { hide: { referenceHidden: true } },
    });

    const { wrapper } = await openAndGetConfig();

    const content = document.querySelector(".mt-floating-ui__content") as HTMLElement;
    expect(content.style.visibility).toBe("hidden");

    wrapper.unmount();
  });

  it("shows the content again when the reference is visible", async () => {
    computePositionMock.mockResolvedValue({
      x: 10,
      y: 20,
      placement: "bottom-start",
      strategy: "fixed",
      middlewareData: { hide: { referenceHidden: false } },
    });

    const { wrapper } = await openAndGetConfig();

    const content = document.querySelector(".mt-floating-ui__content") as HTMLElement;
    expect(content.style.visibility).toBe("visible");

    wrapper.unmount();
  });

  it("keeps the content visible for a reference without a measurable size", async () => {
    computePositionMock.mockResolvedValue({
      x: 10,
      y: 20,
      placement: "bottom-start",
      strategy: "fixed",
      middlewareData: { hide: { referenceHidden: true } },
    });

    const { wrapper } = await openAndGetConfig({}, false);

    const content = document.querySelector(".mt-floating-ui__content") as HTMLElement;
    expect(content.style.visibility).toBe("visible");

    wrapper.unmount();
  });
});
