import { render } from "@testing-library/vue";
import { describe, expect, it } from "vitest";
import MtGrid from "./mt-grid.vue";

function renderGrid(props: Record<string, unknown> = {}) {
  const result = render(MtGrid, { props, slots: { default: "<span>Item</span>" } });
  return { ...result, grid: result.container.firstElementChild as HTMLElement };
}

describe("mt-grid", () => {
  it("renders a plain div without inline styles by default", () => {
    const { grid } = renderGrid();

    expect(grid.tagName).toBe("DIV");
    expect(grid).toHaveClass("mt-grid", "mt-layout-box");
    expect(grid.getAttribute("style")).toBeFalsy();
    expect(grid).not.toHaveAttribute("role");
    expect(grid).not.toHaveAttribute("data-mt-layout");
  });

  it("renders slot content", () => {
    const { getByText } = renderGrid();

    expect(getByText("Item")).toBeInTheDocument();
  });

  it("passes the column and row templates through", () => {
    const { grid } = renderGrid({
      gridTemplateColumns: "repeat(12, 1fr)",
      gridTemplateRows: "auto 1fr",
    });

    expect(grid).toHaveStyle({
      "--mt-grid-columns": "repeat(12, 1fr)",
      "--mt-grid-rows": "auto 1fr",
    });
  });

  it("maps gap keywords to spacing tokens", () => {
    const { grid } = renderGrid({ gap: "base" });

    expect(grid).toHaveStyle({
      "--mt-grid-gap-column": "var(--scale-size-16)",
      "--mt-grid-gap-row": "var(--scale-size-16)",
    });
  });

  it("reads a two-value gap as inline then block", () => {
    const { grid } = renderGrid({ gap: "small large-200" });

    expect(grid).toHaveStyle({
      "--mt-grid-gap-column": "var(--scale-size-12)",
      "--mt-grid-gap-row": "var(--scale-size-32)",
    });
  });

  it("sets row and column gap overrides", () => {
    const { grid } = renderGrid({ gap: "base", rowGap: "none", columnGap: "large" });

    expect(grid).toHaveStyle({
      "--mt-grid-row-gap": "0",
      "--mt-grid-column-gap": "var(--scale-size-20)",
    });
  });

  it("splits placeItems and lets alignItems override the block value", () => {
    const { grid } = renderGrid({ placeItems: "center start", alignItems: "end" });

    expect(grid).toHaveStyle({ "align-items": "end", "justify-items": "start" });
  });

  it("splits placeContent and lets justifyContent override the inline value", () => {
    const { grid } = renderGrid({ placeContent: "safe center", justifyContent: "space-between" });

    expect(grid).toHaveStyle({
      "align-content": "safe center",
      "justify-content": "space-between",
    });
  });

  it("renders responsive values as scoped container rules", () => {
    const { grid } = renderGrid({
      gridTemplateColumns: "@container (inline-size > 400px) 1fr 1fr 1fr, 1fr",
    });

    const id = grid.getAttribute("data-mt-layout");
    expect(id).toBeTruthy();
    expect(grid.getAttribute("style")).toBeFalsy();

    const style = grid.querySelector("style");
    const selector = `.mt-layout-box[data-mt-layout="${id}"]`;
    expect(style?.innerHTML).toBe(
      `${selector}{--mt-grid-columns:1fr}` +
        `@container (inline-size > 400px){${selector}{--mt-grid-columns:1fr 1fr 1fr}}`,
    );
  });

  it("expands padding and its overrides into flow-relative custom properties", () => {
    const { grid } = renderGrid({
      padding: "small base",
      paddingBlock: "large",
      paddingInlineEnd: "none",
    });

    expect(grid).toHaveStyle({
      "--mt-box-p-bs": "var(--scale-size-12)",
      "--mt-box-p-ie": "var(--scale-size-16)",
      "--mt-box-p-be": "var(--scale-size-12)",
      "--mt-box-p-is": "var(--scale-size-16)",
      "--mt-box-pb-start": "var(--scale-size-20)",
      "--mt-box-pb-end": "var(--scale-size-20)",
      "--mt-box-pie": "0",
    });
  });

  it("applies background, border and radius", () => {
    const { grid } = renderGrid({
      background: "subdued",
      border: "base strong",
      borderStyle: "dashed",
      borderRadius: "base",
    });

    expect(grid).toHaveStyle({
      background: "var(--color-background-secondary-default)",
      "border-block-start-width": "var(--scale-size-1)",
      "border-block-start-style": "dashed",
      "border-block-start-color": "var(--color-icon-secondary-default)",
      "border-start-start-radius": "var(--border-radius-m)",
    });
  });

  it("applies sizes and overflow that differ from the defaults", () => {
    const { grid } = renderGrid({ inlineSize: "50%", maxBlockSize: "300px", overflow: "hidden" });

    expect(grid).toHaveStyle({
      "inline-size": "50%",
      "max-block-size": "300px",
      overflow: "hidden",
    });
  });

  it("hides the grid with display none", () => {
    const { grid } = renderGrid({ display: "none" });

    expect(grid).toHaveStyle({ "--mt-box-display": "none" });
  });

  it("renders the element matching the accessibility role", () => {
    expect(renderGrid({ accessibilityRole: "unordered-list" }).grid.tagName).toBe("UL");
    expect(renderGrid({ accessibilityRole: "navigation" }).grid.tagName).toBe("NAV");

    const { grid } = renderGrid({ accessibilityRole: "status", accessibilityLabel: "Results" });
    expect(grid).toHaveAttribute("role", "status");
    expect(grid).toHaveAttribute("aria-label", "Results");
  });

  it("supports the accessibility visibility modes", () => {
    expect(renderGrid({ accessibilityVisibility: "hidden" }).grid).toHaveAttribute(
      "aria-hidden",
      "true",
    );
    expect(renderGrid({ accessibilityVisibility: "exclusive" }).grid).toHaveClass(
      "mt-layout-box--visually-hidden",
    );
  });
});
