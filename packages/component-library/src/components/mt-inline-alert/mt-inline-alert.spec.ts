import { render, screen } from "@testing-library/vue";
import MtInlineAlert from "./mt-inline-alert.vue";

describe("mt-inline-alert", () => {
  it("renders the slot content", () => {
    // ARRANGE
    render(MtInlineAlert, {
      slots: { default: 'Read the <a href="/docs">docs</a>' },
    });

    // ACT & ASSERT
    expect(screen.getByText("Read the")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "docs" })).toBeInTheDocument();
  });

  it("renders the neutral variant by default", () => {
    // ARRANGE
    const { container } = render(MtInlineAlert);

    // ACT & ASSERT
    expect(container.firstElementChild).toHaveClass("mt-inline-alert--neutral");
    expect(screen.getByTestId("mt-icon__solid-info-circle")).toBeInTheDocument();
  });

  it.each([
    ["info", "solid-info-circle"],
    ["attention", "solid-exclamation-triangle"],
    ["critical", "solid-exclamation-circle"],
    ["positive", "solid-check-circle"],
  ] as const)("shows the icon of the %s variant", (variant, icon) => {
    // ARRANGE
    const { container } = render(MtInlineAlert, { props: { variant } });

    // ACT & ASSERT
    expect(container.firstElementChild).toHaveClass(`mt-inline-alert--${variant}`);
    expect(screen.getByTestId(`mt-icon__${icon}`)).toBeInTheDocument();
  });

  it("hides the icon from assistive technology", () => {
    // ARRANGE
    render(MtInlineAlert);

    // ACT & ASSERT
    expect(screen.getByTestId("mt-icon__solid-info-circle")).toHaveAttribute("aria-hidden", "true");
  });
});
