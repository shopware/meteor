import { expect, fireEvent, fn, waitFor, within } from "@storybook/test";

import meta, {
  Closable,
  WithoutBorder,
  type MtPanelMeta,
  type MtPanelStory,
} from "./mt-panel.stories";

export default {
  ...meta,
  title: "Components/Panel/Interaction tests",
  tags: ["!autodocs"],
} as MtPanelMeta;

// The mouse and the focus are set in `.storybook/test-runner.ts`.
export const VisualTestHoveredHandle: MtPanelStory = {
  name: "Show the resize handle under the mouse",
};

export const VisualTestFocusedHandle: MtPanelStory = {
  name: "Show the focus ring of the resize handle",
};

export const VisualTestWithoutBorder: MtPanelStory = {
  ...WithoutBorder,
  name: "Render without a border",
};

/** Drags the handle by a distance to the right, and returns how the panel is and ends the drag. */
async function dragHandle(canvasElement: HTMLElement, distance: number) {
  const canvas = within(canvasElement);
  const handle = canvas.getByRole("separator");
  const panel = document.getElementById(handle.getAttribute("aria-controls") ?? "");
  if (!panel) throw new Error("Panel not found");

  // The browser only captures the pointer of real input.
  handle.setPointerCapture = () => undefined;

  const start = handle.getBoundingClientRect().x;
  await fireEvent.pointerDown(handle, { button: 0, clientX: start });
  await fireEvent.pointerMove(handle, { buttons: 1, clientX: start + distance });

  return {
    canvas,
    width: () => panel.getBoundingClientRect().width,
    moved: () => handle.getBoundingClientRect().x - start,
    release: () => fireEvent.pointerUp(handle, { clientX: start + distance }),
    cutOff: () => fireEvent.pointerCancel(handle),
  };
}

export const TestDragResizes: MtPanelStory = {
  name: "Resizes with the pointer and reports the width when the drag ends",
  args: {
    "onUpdate:width": fn(),
  },
  play: async ({ canvasElement, args }) => {
    const { width, release } = await dragHandle(canvasElement, -60);

    await expect(width()).toBe(360);
    await expect(args["onUpdate:width"]).not.toHaveBeenCalled();

    await release();

    await expect(args["onUpdate:width"]).toHaveBeenCalledWith(360);
  },
};

export const TestDragCloses: MtPanelStory = {
  ...Closable,
  name: "Closes a closable panel when more than half of its smallest width is out, and keeps its width",
  args: {
    ...Closable.args,
    "onUpdate:width": fn(),
  },
  play: async ({ canvasElement, args }) => {
    const { canvas, release } = await dragHandle(canvasElement, 200);

    await release();

    await expect(canvas.getByRole("button", { name: "Toggle Details" })).toHaveAttribute(
      "aria-expanded",
      "false",
    );
    await waitFor(async () => {
      await expect(canvas.queryByRole("complementary", { name: "Details" })).toBeNull();
    });
    await expect(args["onUpdate:width"]).not.toHaveBeenCalled();
  },
};

export const TestCutOffDragCloses: MtPanelStory = {
  ...Closable,
  name: "Ends a drag that the browser cuts off as the panel shows it",
  play: async ({ canvasElement }) => {
    const { canvas, cutOff } = await dragHandle(canvasElement, 200);

    await cutOff();

    await expect(canvas.getByRole("button", { name: "Toggle Details" })).toHaveAttribute(
      "aria-expanded",
      "false",
    );
  },
};

export const TestDragSlidesBack: MtPanelStory = {
  ...Closable,
  name: "Slides a closable panel back when less than half of its smallest width is out",
  play: async ({ canvasElement }) => {
    const { canvas, width, moved, release } = await dragHandle(canvasElement, 150);

    // The panel follows the pointer, although it can't get narrower.
    await expect(moved()).toBe(150);

    await release();

    await expect(canvas.getByRole("button", { name: "Toggle Details" })).toHaveAttribute(
      "aria-expanded",
      "true",
    );
    await expect(width()).toBe(240);
    await waitFor(async () => {
      await expect(moved()).toBe(60);
    });
  },
};

export const TestDragKeepsOpen: MtPanelStory = {
  name: "Keeps a panel that isn't closable open at its smallest width",
  args: {
    "onUpdate:open": fn(),
  },
  play: async ({ canvasElement, args }) => {
    const { width, release } = await dragHandle(canvasElement, 290);

    await release();

    await expect(args["onUpdate:open"]).not.toHaveBeenCalled();
    await expect(width()).toBe(240);
  },
};
