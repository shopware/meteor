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

function middlewareOptions(config: ComputePositionConfig, name: string): unknown {
  return (config.middleware ?? []).find(
    (entry): entry is Middleware =>
      entry !== false && entry != null && typeof entry === "object" && entry.name === name,
  )?.options;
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

  it("keeps a 16 pixel viewport margin when flipping, shifting and sizing constrained content", async () => {
    const { wrapper, config } = await openAndGetConfig({ constrainToViewport: true });

    for (const name of ["flip", "shift", "size"]) {
      expect(middlewareOptions(config, name)).toMatchObject({ padding: 16 });
    }

    wrapper.unmount();
  });

  it("neither shifts nor keeps a viewport margin by default", async () => {
    const { wrapper, config } = await openAndGetConfig();

    expect(middlewareNames(config)).not.toContain("shift");
    expect(middlewareOptions(config, "flip")).not.toHaveProperty("padding");
    expect(middlewareOptions(config, "size")).not.toHaveProperty("padding");

    wrapper.unmount();
  });

  it("places the arrow after shift when constrained, so it keeps pointing at the reference", async () => {
    const { wrapper, config } = await openAndGetConfig({
      constrainToViewport: true,
      showArrow: true,
    });

    const names = middlewareNames(config);
    expect(names.indexOf("arrow")).toBeGreaterThan(names.indexOf("shift"));
    expect(names.indexOf("arrow")).toBeGreaterThan(names.indexOf("size"));

    wrapper.unmount();
  });

  it("passes the available space to the default slot and as CSS variables", async () => {
    computePositionMock.mockImplementationOnce(async (_reference, floating, config) => {
      // Calls `apply` the way Floating UI does, with negative space clamped to 0.
      await (
        middlewareOptions(config as ComputePositionConfig, "size") as {
          apply: (state: Record<string, unknown>) => void;
        }
      ).apply({
        rects: { reference: { width: 200, height: 40 } },
        availableWidth: 300,
        availableHeight: -20,
        elements: { floating },
      });

      return { x: 0, y: 0, placement: "bottom-start", strategy: "fixed", middlewareData: {} };
    });

    const wrapper = mount(MtFloatingUi, {
      attachTo: document.body,
      slots: {
        trigger: `<div>Trigger</div>`,
        default: `<template #default="{ availableWidth, availableHeight }">
          <div id="slotProps">{{ availableWidth }}x{{ availableHeight }}</div>
        </template>`,
      },
      props: { isOpened: false },
    });

    await wrapper.setProps({ isOpened: true });
    await flushPromises();

    const content = document.querySelector<HTMLElement>(".mt-floating-ui__content")!;
    expect(content.style.getPropertyValue("--mt-floating-ui-available-width")).toBe("300px");
    expect(content.style.getPropertyValue("--mt-floating-ui-available-height")).toBe("0px");
    expect(document.querySelector("#slotProps")?.textContent).toBe("300x0");

    wrapper.unmount();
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
