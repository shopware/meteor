import { render } from "@testing-library/vue";
import { describe, expect, it } from "vitest";
import MtGridItem from "./mt-grid-item.vue";

function renderItem(props: Record<string, unknown> = {}) {
  const result = render(MtGridItem, { props, slots: { default: "<span>Item</span>" } });
  return { ...result, item: result.container.firstElementChild as HTMLElement };
}

describe("mt-grid-item", () => {
  it("renders a plain div without inline styles by default", () => {
    const { item } = renderItem();

    expect(item.tagName).toBe("DIV");
    expect(item).toHaveClass("mt-grid-item", "mt-layout-box");
    expect(item.getAttribute("style")).toBeFalsy();
  });

  it("renders slot content", () => {
    const { getByText } = renderItem();

    expect(getByText("Item")).toBeInTheDocument();
  });

  it("spans columns and rows", () => {
    const { item } = renderItem({ gridColumn: "span 2", gridRow: "span 3" });

    expect(item).toHaveStyle({ "grid-column": "span 2", "grid-row": "span 3" });
  });

  it("supports box props", () => {
    const { item } = renderItem({ padding: "small", background: "subdued", border: "base" });

    expect(item).toHaveStyle({
      "--mt-box-p-bs": "var(--scale-size-12)",
      background: "var(--color-background-secondary-default)",
      "border-inline-start-style": "solid",
    });
  });

  it("supports responsive display", () => {
    const { item } = renderItem({ display: "@container (inline-size > 500px) auto, none" });

    const css = item.querySelector("style")?.innerHTML;
    expect(css).toContain("{--mt-box-display:none}");
    expect(css).toContain("@container (inline-size > 500px){");
    expect(css).toContain("{--mt-box-display:block}");
  });
});
