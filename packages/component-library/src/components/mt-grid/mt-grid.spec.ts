import { render } from "@testing-library/vue";
import { describe, expect, it } from "vitest";
import MtGrid from "./mt-grid.vue";

function renderGrid(props: Record<string, unknown> = {}) {
  const result = render(MtGrid, { props, slots: { default: "<span>Item</span>" } });
  const grid = result.container.firstElementChild as HTMLElement;
  const inner = grid.querySelector(".mt-grid__inner") as HTMLElement;
  return { ...result, grid, inner };
}

describe("mt-grid", () => {
  it("renders two columns with a 32px gap, aligned to the end, by default", () => {
    const { inner } = renderGrid();

    expect(inner).toHaveClass("mt-grid__inner", "mt-grid__inner--align-end");
    expect(inner).toHaveStyle({
      "--mt-grid-columns": "1fr 1fr",
      "--mt-grid-row-gap": "var(--scale-size-32)",
      "--mt-grid-column-gap": "var(--scale-size-32)",
    });
  });

  it("renders slot content inside the grid", () => {
    const { getByText, inner } = renderGrid();

    expect(inner).toContainElement(getByText("Item"));
  });

  it("uses the column template as given", () => {
    const { inner } = renderGrid({ gridTemplateColumns: "2fr 1fr" });

    expect(inner).toHaveStyle({ "--mt-grid-columns": "2fr 1fr" });
  });

  it("maps gap sizes to spacing tokens", () => {
    const { inner } = renderGrid({ gap: "s" });

    expect(inner).toHaveStyle({
      "--mt-grid-row-gap": "var(--scale-size-16)",
      "--mt-grid-column-gap": "var(--scale-size-16)",
    });
  });

  it("lets row and column gap override the shared gap", () => {
    const { inner } = renderGrid({ gap: "s", rowGap: "none", columnGap: "m" });

    expect(inner).toHaveStyle({
      "--mt-grid-row-gap": "0",
      "--mt-grid-column-gap": "var(--scale-size-24)",
    });
  });

  it("applies the alignment class", () => {
    const { inner } = renderGrid({ align: "start" });

    expect(inner).toHaveClass("mt-grid__inner--align-start");
    expect(inner).not.toHaveClass("mt-grid__inner--align-end");
  });

  it("stretches items across their column by default", () => {
    const { inner } = renderGrid();

    expect(inner).toHaveClass("mt-grid__inner--justify-stretch");
  });

  it("applies the justify class", () => {
    const { inner } = renderGrid({ justify: "end" });

    expect(inner).toHaveClass("mt-grid__inner--justify-end");
    expect(inner).not.toHaveClass("mt-grid__inner--justify-stretch");
  });

  it("stacks into one column below 480px by default", () => {
    const { grid } = renderGrid();

    const id = grid.getAttribute("data-mt-grid");
    expect(id).toBeTruthy();
    expect(grid).toHaveClass("mt-grid--stackable");

    const selector = `.mt-grid[data-mt-grid="${id}"]>.mt-grid__inner`;
    expect(grid.querySelector("style")?.innerHTML).toBe(
      `@container (width < 480px){` +
        `${selector}{grid-template-columns:minmax(0,1fr)}` +
        `${selector}>.mt-grid-item{grid-column:1/-1}` +
        `}`,
    );
  });

  it("uses a custom stacking width", () => {
    const { grid } = renderGrid({ stackBelow: "40rem" });

    expect(grid.querySelector("style")?.innerHTML).toContain("@container (width < 40rem)");
  });

  it("never stacks with stackBelow none", () => {
    const { grid } = renderGrid({ stackBelow: "none" });

    expect(grid).not.toHaveClass("mt-grid--stackable");
    expect(grid).not.toHaveAttribute("data-mt-grid");
    expect(grid.querySelector("style")).toBeNull();
  });

  it("ignores stacking widths that are not plain lengths", () => {
    const { grid } = renderGrid({ stackBelow: "1px){}body{color:red" });

    expect(grid.querySelector("style")).toBeNull();
  });
});
