import { render, screen } from "@testing-library/vue";
import MtContentHeader from "./mt-content-header.vue";

describe("mt-content-header", () => {
  it("is a heading below the one of the page", () => {
    // ACT
    render(MtContentHeader, { props: { heading: "Running shoes" } });

    // ASSERT
    expect(screen.getByRole("heading", { level: 2, name: "Running shoes" })).toBeInTheDocument();
  });
});
