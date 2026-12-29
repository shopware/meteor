import { render, screen } from "@testing-library/vue";
import MtUser from "./mt-user.vue";

describe("mt-user", () => {
  it("shows the initials of the first and the last word of the name", () => {
    // ACT
    render(MtUser, { props: { name: "Jane van Doe" } });

    // ASSERT
    expect(screen.getByTestId("mt-avatar-initials")).toHaveTextContent("JD");
  });

  it("hides the avatar from assistive technology, as the name tells the user", () => {
    // ACT
    render(MtUser, { props: { name: "Jane Doe" } });

    // ASSERT
    expect(screen.getByTestId("mt-avatar-initials").closest("[aria-hidden]")).not.toBeNull();
  });

  it("keeps the name available to assistive technology when only the avatar is shown", () => {
    // ACT
    render(MtUser, { props: { name: "Jane Doe", compact: true } });

    // ASSERT
    expect(screen.getByText("Jane Doe").closest(".visually-hidden")).not.toBeNull();
    expect(screen.getByText("Jane Doe").closest("[aria-hidden]")).toBeNull();
  });
});
