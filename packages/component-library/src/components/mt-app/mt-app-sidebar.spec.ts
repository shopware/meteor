import { defineComponent, h } from "vue";
import { render, screen, within } from "@testing-library/vue";
import userEvent from "@testing-library/user-event";
import MtAppSidebar from "./mt-app-sidebar.vue";
import MtApp from "./mt-app.vue";
import MtAppPanelTrigger from "./mt-app-panel-trigger.vue";
import { stubMatchMedia } from "./__tests__/app-test-utils";

const sections = [{ items: [{ label: "Dashboard", href: "#" }] }];

// Stands in for a link component other than `router-link`.
const LinkStub = defineComponent({
  props: { to: { type: String, required: true } },
  template: `<a :href="to"><slot /></a>`,
});

describe("mt-app-sidebar", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("renders the sections as a navigation landmark inside", () => {
    // ACT
    render(MtAppSidebar, { props: { sections } });

    // ASSERT
    const navigation = screen.getByRole("navigation", { name: "Main" });
    expect(screen.getByRole("complementary")).toContainElement(navigation);
    expect(navigation).toContainElement(screen.getByRole("link", { name: "Dashboard" }));
  });

  it("passes the settings of the navigation on to it", () => {
    // ACT
    render(MtAppSidebar, {
      props: {
        sections: [{ items: [{ id: "orders", label: "Orders", to: "/orders" }] }],
        activeItem: "orders",
        linkComponent: LinkStub,
        ariaLabel: "Shop",
      },
      slots: {
        suffix: `<template #suffix="{ item }"><span>{{ item.label }} count</span></template>`,
      },
    });

    // ASSERT
    const navigation = screen.getByRole("navigation", { name: "Shop" });
    const link = within(navigation).getByRole("link", { name: /Orders/ });
    expect(link).toHaveAttribute("href", "/orders");
    expect(link).toHaveAttribute("aria-current", "page");
    expect(within(navigation).getByText("Orders count")).toBeInTheDocument();
  });

  it("emits the item and closes the drawer it is in when one is chosen", async () => {
    // ARRANGE
    stubMatchMedia(390);
    const onItemClick = vi.fn();
    render(MtApp, {
      slots: {
        navigation: () => h(MtAppSidebar, { sections, onItemClick }),
        default: () => h(MtAppPanelTrigger, { panel: "navigation" }),
      },
    });
    const trigger = await screen.findByRole("button", { name: "Toggle Navigation" });
    await userEvent.click(trigger);

    // ACT
    await userEvent.click(screen.getByRole("link", { name: "Dashboard" }));

    // ASSERT
    expect(onItemClick).toHaveBeenCalledWith(sections[0].items[0]);
    expect(trigger).toHaveAttribute("aria-expanded", "false");
  });

  it("puts the header and the actions before the navigation, and the footer after it", () => {
    // ACT
    render(MtAppSidebar, {
      props: { sections },
      slots: { header: "Demo shop", actions: "Notifications", footer: "Jane Doe" },
    });

    // ASSERT
    expect(screen.getByRole("complementary")).toHaveTextContent(
      /Demo shop.*Notifications.*Dashboard.*Jane Doe/,
    );
  });
});
