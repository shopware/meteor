import { render, screen, waitFor, within } from "@testing-library/vue";
import { userEvent } from "@testing-library/user-event";
import { defineComponent, h, ref, type FunctionalComponent } from "vue";
import { createMemoryHistory, createRouter } from "vue-router";
import MtNavigation from "./mt-navigation.vue";
import type { NavigationItem, NavigationSection } from "./mt-navigation.vue";

// Stands in for `router-link`: the library does not depend on vue-router
const RouterLinkStub: FunctionalComponent<{ to: { name: string } }> = (props, { slots }) =>
  h("a", { href: `#${props.to.name}`, "data-testid": "router-link" }, slots.default?.());

RouterLinkStub.props = { to: { type: Object, required: true } };

/**
 * An item navigating to the named route, active when it is the current one.
 */
function route(label: string, name: string, current?: string): NavigationItem {
  return { label, to: { name }, active: name === current };
}

/**
 * The sample tree: a leaf, a branch three levels deep with one level too many, and an external link.
 */
function sampleItems(current?: string): NavigationItem[] {
  return [
    route("Dashboard", "sw.dashboard.index", current),
    {
      label: "Products",
      icon: "products",
      children: [
        {
          label: "Overview",
          children: [
            route("All products", "sw.product.index", current),
            { label: "Reviews", children: [route("Too deep", "sw.deep.index", current)] },
          ],
        },
        route("Categories", "sw.category.index", current),
      ],
    },
    { label: "Docs", href: "https://docs.shopware.com", target: "_blank" },
  ];
}

function sampleSections(current?: string): NavigationSection[] {
  return [{ items: sampleItems(current) }];
}

function renderNavigation(
  props: Record<string, unknown> = {},
  slots: Record<string, unknown> = {},
) {
  return render(MtNavigation, {
    props: {
      linkComponent: RouterLinkStub,
      sections: sampleSections(),
      ...props,
    },
    slots,
  });
}

/**
 * The label of a navigation item. Section headers may repeat an item label, so match the label element.
 */
function getRowLabel(text: string, container: HTMLElement = document.body) {
  return within(container).getByText(text, { selector: ".mt-navigation__link-label" });
}

function queryRowLabel(text: string) {
  return screen.queryByText(text, { selector: ".mt-navigation__link-label" });
}

describe("mt-navigation", () => {
  beforeEach(() => {
    vi.spyOn(console, "warn").mockImplementation(() => {});
  });

  describe("label", () => {
    it("names the navigation after the label prop", () => {
      renderNavigation({ label: "Settings navigation" });

      expect(screen.getByRole("navigation", { name: "Settings navigation" })).toBeInTheDocument();
    });
  });

  describe("rows", () => {
    it("renders the top level rows", () => {
      renderNavigation();

      const navigation = screen.getByRole("navigation", { name: "Main" });

      expect(getRowLabel("Dashboard", navigation)).toBeVisible();
      expect(getRowLabel("Products", navigation)).toBeVisible();
      expect(getRowLabel("Docs", navigation)).toBeVisible();
    });

    it("renders rows with a target through the link component", () => {
      renderNavigation();

      expect(getRowLabel("Dashboard").closest("a")).toHaveAttribute("href", "#sw.dashboard.index");
    });

    it("renders external links as plain anchors", () => {
      renderNavigation();

      const link = getRowLabel("Docs").closest("a");

      expect(link).toHaveAttribute("href", "https://docs.shopware.com");
      expect(link).toHaveAttribute("target", "_blank");
    });

    it("marks external links with a trailing icon and announces the new tab", () => {
      renderNavigation();

      const link = getRowLabel("Docs").closest("a")!;

      expect(link.querySelector(".mt-navigation__link-external-icon")).not.toBeNull();
      expect(link).toHaveAccessibleName("Docs (opens in a new tab)");
    });

    it("shows no external icon on rows with a route target", () => {
      renderNavigation();

      const link = getRowLabel("Dashboard").closest("a")!;

      expect(link.querySelector(".mt-navigation__link-external-icon")).toBeNull();
    });

    it("drops rows nested deeper than three levels", () => {
      renderNavigation({ sections: sampleSections("sw.product.index") });

      expect(getRowLabel("Reviews")).toBeInTheDocument();
      expect(queryRowLabel("Too deep")).toBeNull();
      expect(console.warn).toHaveBeenCalledWith(expect.stringContaining('"Reviews"'));
    });

    it("renders a row with an empty children list as a leaf", () => {
      renderNavigation({ sections: [{ items: [{ label: "Empty", children: [] }] }] });

      expect(getRowLabel("Empty").closest(".mt-navigation__link")).not.toHaveAttribute(
        "aria-expanded",
      );
      expect(screen.queryByRole("button")).toBeNull();
    });

    it("renders a row with both a link and nested rows as a group", () => {
      // @ts-expect-error An item either links to a page or holds nested items
      const item: NavigationItem = {
        label: "Products",
        to: "/products",
        children: [{ label: "Overview" }],
      };

      renderNavigation({ sections: [{ items: [item] }] });

      expect(screen.getByRole("button", { name: "Products" })).toBeInTheDocument();
      expect(console.warn).toHaveBeenCalledWith(expect.stringContaining('"Products"'));
    });

    it("keeps the link of a row on the last level without warning that it is ignored", () => {
      // @ts-expect-error An item either links to a page or holds nested items
      const reviews: NavigationItem = {
        label: "Reviews",
        to: { name: "sw.review.index" },
        active: true,
        children: [{ label: "Too deep" }],
      };

      renderNavigation({
        sections: [
          {
            items: [{ label: "Products", children: [{ label: "Overview", children: [reviews] }] }],
          },
        ],
      });

      expect(getRowLabel("Reviews").closest("a")).toHaveAttribute("href", "#sw.review.index");
      expect(console.warn).not.toHaveBeenCalledWith(
        expect.stringContaining('"Reviews" has both a link'),
      );
    });

    it("expands a branch when its row is clicked", async () => {
      renderNavigation();

      expect(getRowLabel("Overview")).not.toBeVisible();

      await userEvent.click(screen.getByRole("button", { name: "Products" }));

      expect(getRowLabel("Overview")).toBeVisible();
      expect(getRowLabel("Categories")).toBeVisible();
    });

    it("opens the branch holding the active row and marks the row as current", async () => {
      renderNavigation({ sections: sampleSections("sw.category.index") });

      await waitFor(() => expect(getRowLabel("Categories")).toBeVisible());

      expect(getRowLabel("Categories").closest(".mt-navigation__link")).toHaveAttribute(
        "aria-current",
        "page",
      );
      expect(getRowLabel("Dashboard").closest(".mt-navigation__link")).not.toHaveAttribute(
        "aria-current",
      );
      expect(getRowLabel("Products").closest(".mt-navigation__link")).not.toHaveAttribute(
        "aria-current",
      );
    });

    it.each(["products", "solid-products"])(
      "shows the icon %s in the regular style on an inactive row",
      (icon) => {
        renderNavigation({
          sections: [{ items: [{ label: "Products", icon, to: { name: "sw" } }] }],
        });

        expect(screen.getByTestId("mt-icon__regular-products")).toBeInTheDocument();
      },
    );

    it("shows the icon in the solid style on the row holding the active row", async () => {
      renderNavigation({ sections: sampleSections("sw.category.index") });

      await waitFor(() =>
        expect(screen.getByTestId("mt-icon__solid-products")).toBeInTheDocument(),
      );
    });

    it("marks a closed branch with aria-current true in place of the active row it hides", async () => {
      renderNavigation({ sections: sampleSections("sw.category.index") });

      await waitFor(() => expect(getRowLabel("Categories")).toBeVisible());

      await userEvent.click(screen.getByRole("button", { name: "Products" }));

      await waitFor(() => expect(getRowLabel("Categories")).not.toBeVisible());
      expect(getRowLabel("Products").closest(".mt-navigation__link")).toHaveAttribute(
        "aria-current",
        "true",
      );
    });

    it("emits navigate with the clicked row", async () => {
      const { emitted } = renderNavigation();

      await userEvent.click(getRowLabel("Dashboard"));

      expect(emitted().navigate).toEqual([
        [expect.objectContaining({ label: "Dashboard", to: { name: "sw.dashboard.index" } })],
      ]);
    });

    it("does not emit navigate for a row that only toggles", async () => {
      const { emitted } = renderNavigation();

      await userEvent.click(screen.getByRole("button", { name: "Products" }));

      expect(emitted().navigate).toBeUndefined();
    });

    it("renders the suffix slot after the label of each row", () => {
      renderNavigation(
        {},
        {
          suffix: ({ item }: { item: NavigationItem }) =>
            item.label === "Dashboard" ? h("span", { "data-testid": "suffix" }, "new") : null,
        },
      );

      expect(screen.getByTestId("suffix")).toHaveTextContent("new");
      expect(getRowLabel("Dashboard").nextElementSibling).toBe(screen.getByTestId("suffix"));
    });
  });

  describe("active state", () => {
    const Wrapper = defineComponent({
      props: { current: { type: String, default: undefined } },
      setup(props) {
        return () =>
          h(MtNavigation, {
            linkComponent: RouterLinkStub,
            sections: [
              { items: sampleItems(props.current) },
              {
                header: "Help",
                items: [
                  {
                    label: "Help",
                    children: [
                      route("FAQ", "sw.faq.index", props.current),
                      route("Contact", "sw.contact.index", props.current),
                    ],
                  },
                ],
              },
            ],
          });
      },
    });

    it("moves the open branch along with the active row", async () => {
      const { rerender } = render(Wrapper, { props: { current: "sw.product.index" } });

      await waitFor(() => expect(getRowLabel("Overview")).toBeVisible());
      expect(getRowLabel("FAQ")).not.toBeVisible();

      await rerender({ current: "sw.faq.index" });

      await waitFor(() => expect(getRowLabel("FAQ")).toBeVisible());
      expect(getRowLabel("Overview")).not.toBeVisible();
      expect(getRowLabel("FAQ").closest(".mt-navigation__link")).toHaveAttribute(
        "aria-current",
        "page",
      );
    });

    it("closes the open branch when a top level row becomes active", async () => {
      const { rerender } = render(Wrapper, { props: { current: "sw.product.index" } });

      await waitFor(() => expect(getRowLabel("Overview")).toBeVisible());

      await rerender({ current: "sw.dashboard.index" });

      await waitFor(() => expect(getRowLabel("Overview")).not.toBeVisible());
      expect(getRowLabel("Dashboard").closest(".mt-navigation__link")).toHaveAttribute(
        "aria-current",
        "page",
      );
    });

    it("reopens a manually closed branch when the active row moves inside it", async () => {
      const { rerender } = render(Wrapper, { props: { current: "sw.product.index" } });

      await waitFor(() => expect(getRowLabel("Overview")).toBeVisible());

      await userEvent.click(screen.getByRole("button", { name: "Products" }));
      await waitFor(() => expect(getRowLabel("Overview")).not.toBeVisible());

      await rerender({ current: "sw.category.index" });

      await waitFor(() => expect(getRowLabel("Categories")).toBeVisible());
      expect(getRowLabel("Categories").closest(".mt-navigation__link")).toHaveAttribute(
        "aria-current",
        "page",
      );
    });

    it("keeps one top level branch open across sections", async () => {
      render(Wrapper);

      await userEvent.click(screen.getByRole("button", { name: "Products" }));
      expect(getRowLabel("Overview")).toBeVisible();

      await userEvent.click(screen.getByRole("button", { name: "Help" }));

      expect(getRowLabel("FAQ")).toBeVisible();
      expect(getRowLabel("Overview")).not.toBeVisible();
    });
  });

  describe("isActive", () => {
    function routeName(item: NavigationItem) {
      return (item.to as { name?: string } | undefined)?.name;
    }

    it("marks the row it matches as current and opens its branch", async () => {
      renderNavigation({
        isActive: (item: NavigationItem) => routeName(item) === "sw.category.index",
      });

      await waitFor(() => expect(getRowLabel("Categories")).toBeVisible());

      expect(getRowLabel("Categories").closest(".mt-navigation__link")).toHaveAttribute(
        "aria-current",
        "page",
      );
    });

    it("follows the current route without new sections", async () => {
      const current = ref("sw.dashboard.index");

      renderNavigation({ isActive: (item: NavigationItem) => routeName(item) === current.value });

      expect(getRowLabel("Dashboard").closest(".mt-navigation__link")).toHaveAttribute(
        "aria-current",
        "page",
      );

      current.value = "sw.category.index";

      await waitFor(() => expect(getRowLabel("Categories")).toBeVisible());
      expect(getRowLabel("Categories").closest(".mt-navigation__link")).toHaveAttribute(
        "aria-current",
        "page",
      );
      expect(getRowLabel("Dashboard").closest(".mt-navigation__link")).not.toHaveAttribute(
        "aria-current",
      );
    });

    it("marks only the deepest matching row as the current page", async () => {
      renderNavigation({
        isActive: (item: NavigationItem) =>
          item.label === "Overview" || routeName(item) === "sw.product.index",
      });

      await waitFor(() => expect(getRowLabel("All products")).toBeVisible());

      expect(getRowLabel("All products").closest(".mt-navigation__link")).toHaveAttribute(
        "aria-current",
        "page",
      );
      expect(getRowLabel("Overview").closest(".mt-navigation__link")).not.toHaveAttribute(
        "aria-current",
      );
    });
  });

  describe("current page", () => {
    async function renderAt(
      path: string,
      items: NavigationItem[],
      props: Record<string, unknown> = {},
    ) {
      const router = createRouter({
        history: createMemoryHistory(),
        routes: [
          { path: "/", component: {} },
          { path: "/products/:id?", component: {} },
          { path: "/categories", component: {} },
          { path: "/orders", component: {} },
        ],
      });

      await router.push(path);
      render(MtNavigation, {
        props: { sections: [{ items }], ...props },
        global: { plugins: [router] },
      });

      return router;
    }

    function link(label: string) {
      return getRowLabel(label).closest(".mt-navigation__link");
    }

    it("marks the item linking to the current route as the current page", async () => {
      const router = await renderAt("/products/1", [
        { label: "Dashboard", to: "/" },
        { label: "Products", to: "/products" },
      ]);

      expect(link("Products")).toHaveAttribute("aria-current", "page");
      expect(link("Dashboard")).not.toHaveAttribute("aria-current");

      await router.push("/");

      await waitFor(() => expect(link("Dashboard")).toHaveAttribute("aria-current", "page"));
      expect(link("Products")).not.toHaveAttribute("aria-current");
    });

    it("opens the group holding the current page", async () => {
      await renderAt("/categories", [
        { label: "Dashboard", to: "/" },
        {
          label: "Catalog",
          children: [
            { label: "Products", to: "/products" },
            { label: "Categories", to: "/categories" },
          ],
        },
      ]);

      await waitFor(() => expect(getRowLabel("Categories")).toBeVisible());
      expect(link("Categories")).toHaveAttribute("aria-current", "page");
    });

    it("lets isActive name the current page, and finds it on the pages isActive names none for", async () => {
      const items: NavigationItem[] = [
        { id: "products", label: "Products", to: "/products" },
        { id: "orders", label: "Orders", to: "/orders" },
      ];
      // The app's own rule for a page that isn't below the link of its item
      const isOrderPage = ref(false);
      const isActive = (item: NavigationItem) => item.id === "orders" && isOrderPage.value;

      await renderAt("/products/1", items, { isActive });

      expect(link("Products")).toHaveAttribute("aria-current", "page");

      isOrderPage.value = true;

      await waitFor(() => expect(link("Orders")).toHaveAttribute("aria-current", "page"));
      expect(link("Products")).not.toHaveAttribute("aria-current");
    });
  });

  describe("row ids", () => {
    function translatedSections(de: boolean): NavigationSection[] {
      return [
        {
          items: [
            {
              id: "products",
              label: de ? "Produkte" : "Products",
              children: [
                {
                  id: "overview",
                  label: de ? "Übersicht" : "Overview",
                  to: { name: "sw.product.index" },
                },
              ],
            },
          ],
        },
      ];
    }

    it("keeps a branch open when its label changes but its id stays", async () => {
      const { rerender } = renderNavigation({ sections: translatedSections(false) });

      await userEvent.click(screen.getByRole("button", { name: "Products" }));
      await waitFor(() => expect(getRowLabel("Overview")).toBeVisible());

      await rerender({ sections: translatedSections(true) });

      expect(getRowLabel("Übersicht")).toBeVisible();
    });
  });

  describe("keyboard", () => {
    it("moves focus between the visible links without wrapping", async () => {
      renderNavigation();

      const dashboard = getRowLabel("Dashboard").closest("a") as HTMLElement;
      const products = screen.getByRole("button", { name: "Products" });
      const docs = getRowLabel("Docs").closest("a") as HTMLElement;

      dashboard.focus();

      await userEvent.keyboard("{ArrowUp}");
      expect(dashboard).toHaveFocus();

      // The closed branch hides its items, so the next link is the external one
      await userEvent.keyboard("{ArrowDown}{ArrowDown}");
      expect(docs).toHaveFocus();

      await userEvent.keyboard("{ArrowDown}");
      expect(docs).toHaveFocus();

      await userEvent.keyboard("{Home}");
      expect(dashboard).toHaveFocus();

      await userEvent.keyboard("{End}");
      expect(docs).toHaveFocus();

      await userEvent.keyboard("{ArrowUp}");
      expect(products).toHaveFocus();
    });

    it("skips label-only rows", async () => {
      renderNavigation({
        sections: [
          {
            items: [
              route("Dashboard", "sw.dashboard.index"),
              { label: "Coming soon" },
              route("Orders", "sw.order.index"),
            ],
          },
        ],
      });

      const dashboard = getRowLabel("Dashboard").closest("a") as HTMLElement;
      const orders = getRowLabel("Orders").closest("a") as HTMLElement;

      dashboard.focus();

      await userEvent.keyboard("{ArrowDown}");
      expect(orders).toHaveFocus();

      await userEvent.keyboard("{ArrowUp}");
      expect(dashboard).toHaveFocus();
    });

    it("leaves keys pressed inside slotted content alone", async () => {
      renderNavigation(
        {
          sections: [
            {
              items: [route("Dashboard", "sw.dashboard.index"), route("Orders", "sw.order.index")],
            },
          ],
        },
        {
          suffix: ({ item }: { item: NavigationItem }) =>
            item.label === "Orders" ? h("button", { type: "button" }, "new") : null,
        },
      );

      const suffixButton = screen.getByRole("button", { name: "new" });

      suffixButton.focus();
      await userEvent.keyboard("{ArrowUp}");

      expect(suffixButton).toHaveFocus();
    });
  });

  describe("horizontal", () => {
    const sections: NavigationSection[] = [
      {
        items: [
          route("Dashboard", "sw.dashboard.index"),
          {
            label: "Products",
            children: [
              route("Overview", "sw.product.index"),
              route("Categories", "sw.category.index"),
            ],
          },
          { label: "Help", children: [route("FAQ", "sw.faq.index")] },
        ],
      },
    ];

    function renderHorizontal() {
      return renderNavigation({ orientation: "horizontal", sections });
    }

    function getLink(text: string) {
      return getRowLabel(text).closest("a") as HTMLElement;
    }

    it("opens the panel of a row on hover or click, one at a time", async () => {
      renderHorizontal();

      const products = screen.getByRole("button", { name: "Products" });
      const help = screen.getByRole("button", { name: "Help" });

      await userEvent.hover(products);

      expect(products).toHaveAttribute("aria-expanded", "true");
      expect(products).toHaveAttribute(
        "aria-controls",
        getLink("Overview").closest(".mt-navigation__flyout")?.id,
      );

      await userEvent.hover(help);

      expect(help).toHaveAttribute("aria-expanded", "true");
      expect(products).toHaveAttribute("aria-expanded", "false");
      expect(products).not.toHaveAttribute("aria-controls");

      products.focus();
      await userEvent.keyboard("{Enter}");

      expect(products).toHaveAttribute("aria-expanded", "true");
      expect(help).toHaveAttribute("aria-expanded", "false");
    });

    it("moves along the bar with the mirrored arrow keys in a right-to-left layout", async () => {
      renderHorizontal();
      document.querySelector<HTMLElement>(".mt-navigation__body")!.style.direction = "rtl";

      const dashboard = getLink("Dashboard");
      dashboard.focus();

      await userEvent.keyboard("{ArrowLeft}");
      expect(screen.getByRole("button", { name: "Products" })).toHaveFocus();

      await userEvent.keyboard("{ArrowRight}");
      expect(dashboard).toHaveFocus();
    });

    it("moves Tab through the open panel as if it followed its row", async () => {
      renderHorizontal();

      const products = screen.getByRole("button", { name: "Products" });

      products.focus();
      await userEvent.keyboard("{Enter}");

      await userEvent.tab();
      expect(getLink("Overview")).toHaveFocus();

      await userEvent.tab({ shift: true });
      expect(products).toHaveFocus();

      await userEvent.tab();
      await userEvent.tab();
      expect(getLink("Categories")).toHaveFocus();

      await userEvent.tab();
      expect(screen.getByRole("button", { name: "Help" })).toHaveFocus();
      expect(products).toHaveAttribute("aria-expanded", "false");
    });

    it("closes the panel with Escape, on navigation and when the focus leaves", async () => {
      const { emitted } = renderHorizontal();

      const products = screen.getByRole("button", { name: "Products" });

      products.focus();
      await userEvent.keyboard("{Enter}{Tab}{Escape}");

      expect(products).toHaveAttribute("aria-expanded", "false");
      await waitFor(() => expect(products).toHaveFocus());

      await userEvent.keyboard("{Enter}{Tab}{Enter}");

      expect(emitted().navigate).toEqual([[expect.objectContaining({ label: "Overview" })]]);
      expect(products).toHaveAttribute("aria-expanded", "false");
      await waitFor(() => expect(products).toHaveFocus());

      await userEvent.keyboard("{Enter}");
      getLink("Dashboard").focus();

      await waitFor(() => expect(products).toHaveAttribute("aria-expanded", "false"));
    });
  });

  describe("sections", () => {
    it("renders one list per section, labelled by its header", () => {
      renderNavigation({
        sections: [
          { items: sampleItems().slice(0, 2) },
          { header: "Help", items: [{ label: "Docs", href: "https://docs.shopware.com" }] },
        ],
      });

      const lists = screen
        .getAllByRole("list")
        .filter((list) => list.classList.contains("mt-navigation__list"));

      expect(lists).toHaveLength(2);
      expect(screen.getByRole("heading", { name: "Help" })).toBeVisible();
      expect(within(screen.getByRole("list", { name: "Help" })).getByText("Docs")).toBeVisible();
      expect(lists[0]).not.toHaveAttribute("aria-labelledby");
    });
  });
});
