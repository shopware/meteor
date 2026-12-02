import { render } from "@testing-library/vue";
import { describe, expect, it } from "vitest";
import MtQueryContainer from "./mt-query-container.vue";

describe("mt-query-container", () => {
  it("renders slot content inside a query container", () => {
    const { container, getByText } = render(MtQueryContainer, {
      slots: { default: "<span>Content</span>" },
    });

    expect(container.firstElementChild).toHaveClass("mt-query-container");
    expect(container.firstElementChild?.getAttribute("style")).toBeFalsy();
    expect(getByText("Content")).toBeInTheDocument();
  });

  it("sets the container name", () => {
    const { container } = render(MtQueryContainer, {
      props: { containerName: "main" },
    });

    expect(container.firstElementChild).toHaveStyle({ "container-name": "main" });
  });
});
