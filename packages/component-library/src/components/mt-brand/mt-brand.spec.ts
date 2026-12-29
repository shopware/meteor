import { isInaccessible, render, screen } from "@testing-library/vue";
import MtBrand from "./mt-brand.vue";

describe("mt-brand", () => {
  it("shows the logo of its variant, hidden from assistive technology", () => {
    // ACT
    render(MtBrand, { props: { heading: "Shopware Copilot", variant: "copilot" } });

    // ASSERT
    expect(screen.getByTestId("mt-icon__solid-shopware-copilot")).toHaveAttribute(
      "aria-hidden",
      "true",
    );
  });

  it("keeps the heading and the subheading available to assistive technology when only the logo is shown", () => {
    // ACT
    render(MtBrand, { props: { heading: "Demo shop", subheading: "Shopware", compact: true } });

    // ASSERT
    expect(isInaccessible(screen.getByText("Demo shop"))).toBe(false);
    expect(isInaccessible(screen.getByText("Shopware"))).toBe(false);
  });

  it("replaces the logo with the logo slot", () => {
    // ACT
    render(MtBrand, {
      props: { heading: "Demo shop" },
      slots: { logo: '<img src="logo.svg" alt="My shop" />' },
    });

    // ASSERT
    expect(screen.getByRole("img", { name: "My shop" })).toBeInTheDocument();
    expect(screen.queryByTestId("mt-icon__solid-shopware")).not.toBeInTheDocument();
  });
});
