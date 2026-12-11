import userEvent from "@testing-library/user-event";
import { fireEvent, render, screen } from "@testing-library/vue";
import MtHelpText from "./mt-help-text.vue";
import { flushPromises } from "@vue/test-utils";

describe("mt-help-text", () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("opens a tooltip when focusing the help text", async () => {
    // ARRANGE
    render(MtHelpText, {
      props: { text: "Some text" },
    });

    const user = userEvent.setup({
      advanceTimers: vi.advanceTimersByTime,
    });

    // ACT
    await user.tab();

    // ASSERT
    expect(screen.getByRole("tooltip")).toBeVisible();
  });

  it("opens a tooltip when hovering the help text", async () => {
    // ARRANGE
    render(MtHelpText, {
      props: { text: "Some text" },
    });

    const user = userEvent.setup({
      advanceTimers: vi.advanceTimersByTime,
    });

    // ACT
    await user.hover(screen.getByRole("button"));

    vi.advanceTimersByTime(550);
    await flushPromises();

    // ASSERT
    expect(screen.getByRole("tooltip")).toBeVisible();
  });

  it("shows the help icon without a label", () => {
    // ARRANGE
    render(MtHelpText, {
      props: { text: "Some text" },
    });

    // ASSERT
    expect(screen.getByTestId("mt-help-text__icon")).toBeInTheDocument();
  });

  it("shows the help icon when the label is empty", () => {
    // ARRANGE
    render(MtHelpText, {
      props: { text: "Some text", label: " " },
    });

    // ASSERT
    expect(screen.getByTestId("mt-help-text__icon")).toBeInTheDocument();
  });

  it("shows the label instead of the icon", () => {
    // ARRANGE
    render(MtHelpText, {
      props: { text: "Some text", label: "Gross price" },
    });

    // ASSERT
    expect(screen.getByRole("button", { name: "Gross price" })).toBeInTheDocument();
    expect(screen.queryByTestId("mt-help-text__icon")).not.toBeInTheDocument();
  });

  it("trims the label", () => {
    // ARRANGE
    render(MtHelpText, {
      props: { text: "Some text", label: " Gross price " },
    });

    // ASSERT
    expect(screen.getByRole("button").textContent).toBe("Gross price");
  });

  it("does not activate a surrounding label when clicking the label trigger", () => {
    // ARRANGE
    render(MtHelpText, {
      props: { text: "Some text", label: "Gross price" },
    });

    const click = new MouseEvent("click", { bubbles: true, cancelable: true });

    // ACT
    screen.getByRole("button").dispatchEvent(click);

    // ASSERT
    expect(click.defaultPrevented).toBe(true);
  });

  it("positions the tooltip at the label when the label is set after mounting", async () => {
    // ARRANGE
    const { rerender } = render(MtHelpText, {
      props: { text: "Some text" },
    });
    await flushPromises();

    await rerender({ label: "Gross price" });
    await flushPromises();

    const trigger = screen.getByRole("button", { name: "Gross price" });
    const getBoundingClientRect = vi.spyOn(trigger, "getBoundingClientRect");

    // ACT
    window.dispatchEvent(new Event("resize"));
    await flushPromises();

    // ASSERT
    expect(getBoundingClientRect).toHaveBeenCalled();
  });

  it("opens a tooltip when hovering the label", async () => {
    // ARRANGE
    render(MtHelpText, {
      props: { text: "Some text", label: "Gross price" },
    });

    const user = userEvent.setup({
      advanceTimers: vi.advanceTimersByTime,
    });

    // ACT
    await user.hover(screen.getByRole("button", { name: "Gross price" }));

    vi.advanceTimersByTime(550);
    await flushPromises();

    // ASSERT
    expect(screen.getByRole("tooltip")).toBeVisible();
  });

  it.each([
    { trigger: "icon", label: undefined },
    { trigger: "label", label: "Gross price" },
  ])("opens a tooltip when clicking the $trigger without hovering it", async ({ label }) => {
    // ARRANGE
    render(MtHelpText, {
      props: { text: "Some text", label, showDelay: 500 },
    });

    // ACT
    await fireEvent.click(screen.getByRole("button"));

    // ASSERT
    expect(screen.getByRole("button")).toHaveFocus();
    expect(screen.getByRole("tooltip")).toBeVisible();
  });

  it.each([
    { trigger: "icon", label: undefined },
    { trigger: "label", label: "Gross price" },
  ])("opens the tooltip again when clicking the $trigger after Escape", async ({ label }) => {
    // ARRANGE
    render(MtHelpText, {
      props: { text: "Some text", label },
    });

    const user = userEvent.setup({
      advanceTimers: vi.advanceTimersByTime,
    });

    await user.click(screen.getByRole("button"));
    await user.keyboard("{Escape}");
    expect(screen.getByRole("tooltip", { hidden: true })).not.toBeVisible();

    // ACT
    await user.click(screen.getByRole("button"));

    // ASSERT
    expect(screen.getByRole("tooltip")).toBeVisible();
  });

  it.each([
    { trigger: "icon", label: undefined, key: "{Enter}" },
    { trigger: "icon", label: undefined, key: " " },
    { trigger: "label", label: "Gross price", key: "{Enter}" },
    { trigger: "label", label: "Gross price", key: " " },
  ])('keeps the tooltip open when pressing "$key" on the $trigger', async ({ label, key }) => {
    // ARRANGE
    render(MtHelpText, {
      props: { text: "Some text", label },
    });

    const user = userEvent.setup({
      advanceTimers: vi.advanceTimersByTime,
    });

    await user.tab();

    // ACT
    await user.keyboard(key);

    // ASSERT
    expect(screen.getByRole("tooltip")).toBeVisible();
  });

  it.each([
    { trigger: "icon", label: undefined, key: "{Enter}" },
    { trigger: "icon", label: undefined, key: " " },
    { trigger: "label", label: "Gross price", key: "{Enter}" },
    { trigger: "label", label: "Gross price", key: " " },
  ])(
    'opens the tooltip again when pressing "$key" on the $trigger after Escape',
    async ({ label, key }) => {
      // ARRANGE
      render(MtHelpText, {
        props: { text: "Some text", label },
      });

      const user = userEvent.setup({
        advanceTimers: vi.advanceTimersByTime,
      });

      await user.tab();
      await user.keyboard("{Escape}");
      expect(screen.getByRole("tooltip", { hidden: true })).not.toBeVisible();

      // ACT
      await user.keyboard(key);

      // ASSERT
      expect(screen.getByRole("tooltip")).toBeVisible();
    },
  );

  it("keeps the click listener of the consumer", async () => {
    // ARRANGE
    const onClick = vi.fn();
    render(MtHelpText, {
      props: { text: "Some text" },
      attrs: { onClick },
    });

    // ACT
    await fireEvent.click(screen.getByRole("button"));

    // ASSERT
    expect(onClick).toHaveBeenCalledOnce();
    expect(screen.getByRole("tooltip")).toBeVisible();
  });

  it.each(["{Enter}", " "])(
    'calls the click listener of the consumer when pressing "%s" on the label',
    async (key) => {
      // ARRANGE
      const onClick = vi.fn();
      render(MtHelpText, {
        props: { text: "Some text", label: "Gross price" },
        attrs: { onClick },
      });

      const user = userEvent.setup({
        advanceTimers: vi.advanceTimersByTime,
      });

      await user.tab();

      // ACT
      await user.keyboard(key);

      // ASSERT
      expect(onClick).toHaveBeenCalledOnce();
    },
  );

  it("leaves a modified Enter press on the label alone", async () => {
    // ARRANGE
    const onClick = vi.fn();
    render(MtHelpText, {
      props: { text: "Some text", label: "Gross price" },
      attrs: { onClick },
    });

    const user = userEvent.setup({
      advanceTimers: vi.advanceTimersByTime,
    });

    await user.tab();

    // ACT
    await user.keyboard("{Meta>}{Enter}{/Meta}");

    // ASSERT
    expect(onClick).not.toHaveBeenCalled();
  });

  it("names the icon trigger", () => {
    // ARRANGE
    render(MtHelpText, {
      props: { text: "Some text" },
    });

    // ASSERT
    expect(screen.getByRole("button", { name: "Help" })).toBeInTheDocument();
  });

  it("keeps the tooltip as a description next to the one of the consumer", () => {
    // ARRANGE
    render(MtHelpText, {
      props: { text: "Some text" },
      attrs: { "aria-describedby": "custom-description" },
    });

    // ASSERT
    const describedBy = screen.getByRole("button").getAttribute("aria-describedby")?.split(" ");
    expect(describedBy).toEqual([
      screen.getByRole("tooltip", { hidden: true }).id,
      "custom-description",
    ]);
  });

  it("positions the tooltip at the trigger when the consumer sets an id", async () => {
    // ARRANGE
    render(MtHelpText, {
      props: { text: "Some text" },
      attrs: { id: "price-help" },
    });
    await flushPromises();

    const trigger = screen.getByRole("button");
    const getBoundingClientRect = vi.spyOn(trigger, "getBoundingClientRect");

    // ACT
    window.dispatchEvent(new Event("resize"));
    await flushPromises();

    // ASSERT
    expect(trigger).toHaveAttribute("id", "price-help");
    expect(getBoundingClientRect).toHaveBeenCalled();
  });

  it("does not keep the tooltip open when the focus leaves the trigger during a click", async () => {
    // ARRANGE
    render(MtHelpText, {
      props: { text: "Some text" },
    });

    const trigger = screen.getByRole("button");
    trigger.addEventListener("focus", () => trigger.blur());

    // ACT
    await fireEvent.click(trigger);

    // ASSERT
    expect(screen.getByRole("tooltip", { hidden: true })).not.toBeVisible();
  });

  it("passes the attributes of the consumer to the trigger only", async () => {
    // ARRANGE
    const onClick = vi.fn();
    render(MtHelpText, {
      props: { text: "Some text" },
      attrs: { onClick, class: "custom-class" },
    });

    // ACT
    await fireEvent.click(screen.getByRole("tooltip", { hidden: true }));

    // ASSERT
    expect(onClick).not.toHaveBeenCalled();
    expect(document.querySelectorAll(".custom-class")).toHaveLength(1);
    expect(screen.getByRole("button")).toHaveClass("custom-class");
  });

  it("keeps the tooltip open when clicking the hovered help text", async () => {
    // ARRANGE
    render(MtHelpText, {
      props: { text: "Some text" },
    });

    const user = userEvent.setup({
      advanceTimers: vi.advanceTimersByTime,
    });

    await user.hover(screen.getByRole("button"));

    vi.advanceTimersByTime(550);
    await flushPromises();

    // ACT
    await user.click(screen.getByRole("button"));
    await flushPromises();

    // ASSERT
    expect(screen.getByRole("tooltip")).toBeVisible();
  });

  it("keeps the tooltip open when clicking the help text a second time", async () => {
    // ARRANGE
    render(MtHelpText, {
      props: { text: "Some text" },
    });

    const user = userEvent.setup({
      advanceTimers: vi.advanceTimersByTime,
    });

    await user.click(screen.getByRole("button"));

    // ACT
    await user.click(screen.getByRole("button"));

    // ASSERT
    expect(screen.getByRole("tooltip")).toBeVisible();
  });

  describe("on a touch screen", () => {
    // The events a tap dispatches in mobile Safari
    async function tap(element: Element) {
      await fireEvent.pointerDown(element, { pointerType: "touch" });
      await fireEvent.mouseOver(element);
      await fireEvent.mouseDown(element);
      await fireEvent.mouseUp(element);
      await fireEvent.click(element);
    }

    it("closes the tooltip on a tap elsewhere that leaves the focus on the trigger", async () => {
      // ARRANGE
      render(MtHelpText, {
        props: { text: "Some text" },
      });

      await tap(screen.getByRole("button"));

      // ACT
      await fireEvent.pointerDown(document.body, { pointerType: "touch" });

      // ASSERT
      expect(screen.getByRole("tooltip", { hidden: true })).not.toBeVisible();
      expect(screen.getByRole("button")).not.toHaveFocus();
    });

    it("keeps the tooltip open on a tap on the tooltip", async () => {
      // ARRANGE
      render(MtHelpText, {
        props: { text: "Some text" },
      });

      await tap(screen.getByRole("button"));

      // ACT
      await fireEvent.pointerDown(screen.getByRole("tooltip"), { pointerType: "touch" });

      // ASSERT
      expect(screen.getByRole("tooltip")).toBeVisible();
    });
  });

  it("uses the overwritten inline styles", async () => {
    // ARRANGE
    render(MtHelpText, {
      props: { text: "Some text" },
      attrs: {
        style: "color: red",
      },
    });

    // ASSERT
    expect(screen.getByRole("button")).toHaveStyle("color: rgb(255, 0, 0)");
  });
});
