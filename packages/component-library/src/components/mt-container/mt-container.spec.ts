import { render, screen } from "@testing-library/vue";
import MtContainer from "./mt-container.vue";

describe("mt-container", () => {
  it("renders as the given element", () => {
    // ACT
    render(MtContainer, {
      props: { as: "main" },
      slots: { default: "Page content" },
    });

    // ASSERT
    expect(screen.getByRole("main")).toHaveTextContent("Page content");
  });
});
