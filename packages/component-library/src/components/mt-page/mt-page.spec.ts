import {
  createCommentVNode,
  defineComponent,
  h,
  nextTick,
  ref,
  shallowRef,
  type Component,
} from "vue";
import { render, screen, waitFor, within } from "@testing-library/vue";
import userEvent from "@testing-library/user-event";
import MtPage from "./mt-page.vue";
import { usePage, type MtPageContext } from "./composables/usePage";
import MtApp from "../mt-app/mt-app.vue";
import MtPanel from "../mt-panel/mt-panel.vue";
import { useAppRegions } from "../mt-app/composables/useAppRegions";
import {
  routerPlugin,
  stubMatchMedia,
  stubResizeObserver,
} from "../mt-app/__tests__/app-test-utils";
import type { BreadcrumbItem } from "../mt-breadcrumb/mt-breadcrumb.vue";

const RouterLinkStub = defineComponent({
  props: {
    to: { type: [String, Object], required: true },
  },
  template: `<a :href="typeof to === 'string' ? to : '#'"><slot /></a>`,
});

const breadcrumbs: BreadcrumbItem[] = [
  { label: "Content", to: "/content" },
  { label: "Shopping Experiences" },
];

function createFakeRouter(previousPage?: string) {
  const afterEachHooks: ((to: unknown, from: unknown) => void)[] = [];

  return {
    currentRoute: { value: { path: "/cms", hash: "" } },
    options: { history: { state: { back: previousPage } } },
    back: vi.fn(),
    push: vi.fn(() => Promise.resolve()),
    afterEach: (hook: (to: unknown, from: unknown) => void) => {
      afterEachHooks.push(hook);
      return () => undefined;
    },
    completeNavigation(to: string, from: string) {
      afterEachHooks.forEach((hook) => {
        hook({ path: to, hash: "" }, { path: from, hash: "" });
      });
    },
  };
}

function renderPage(options: { props?: Record<string, unknown>; router?: unknown } = {}) {
  return render(MtPage, {
    props: { breadcrumbs, ...options.props },
    global: {
      components: { "router-link": RouterLinkStub },
      plugins: options.router ? [routerPlugin(options.router)] : [],
    },
  });
}

describe("mt-page", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  describe("close button", () => {
    it("puts the close button at the start of the header", () => {
      // ACT
      renderPage({ props: { closable: true } });

      // ASSERT
      const [firstButton] = within(screen.getByRole("banner")).getAllByRole("button");
      expect(firstButton).toHaveAccessibleName("Close");
    });

    it("goes back to the previous page of the app", async () => {
      // ARRANGE
      const router = createFakeRouter("/orders");
      renderPage({ props: { closable: true }, router });

      // ACT
      await userEvent.click(screen.getByRole("button", { name: "Close" }));

      // ASSERT
      expect(router.back).toHaveBeenCalledTimes(1);
      expect(router.push).not.toHaveBeenCalled();
    });

    it("goes up the breadcrumb when the page was opened directly", async () => {
      // ARRANGE
      const router = createFakeRouter();
      renderPage({ props: { closable: true }, router });

      // ACT
      await userEvent.click(screen.getByRole("button", { name: "Close" }));

      // ASSERT
      expect(router.push).toHaveBeenCalledWith("/content");
    });

    it("goes to the start page when the breadcrumb leads nowhere", async () => {
      // ARRANGE
      const router = createFakeRouter();
      renderPage({
        props: { closable: true, breadcrumbs: [{ label: "Shopping Experiences" }] },
        router,
      });

      // ACT
      await userEvent.click(screen.getByRole("button", { name: "Close" }));

      // ASSERT
      expect(router.push).toHaveBeenCalledWith("/");
    });

    it("leaves closing to a close listener", async () => {
      // ARRANGE
      const router = createFakeRouter("/orders");
      const onClose = vi.fn();
      renderPage({ props: { closable: true, onClose }, router });

      // ACT
      await userEvent.click(screen.getByRole("button", { name: "Close" }));

      // ASSERT
      expect(onClose).toHaveBeenCalledTimes(1);
      expect(router.back).not.toHaveBeenCalled();
      expect(router.push).not.toHaveBeenCalled();
    });
  });

  describe("panels", () => {
    it("shows the trigger of a closable panel in the desktop layout, named after its mt-panel", async () => {
      // ARRANGE
      render(MtPage, {
        props: { breadcrumbs },
        slots: {
          default: "<p>Canvas</p>",
          "panel-end": () =>
            h(MtPanel, { label: "Properties", icon: "regular-cog", closable: true }, () =>
              h("aside", { "aria-label": "Properties" }, "Fields"),
            ),
        },
        global: { components: { "router-link": RouterLinkStub } },
      });
      const trigger = screen.getByRole("button", { name: "Toggle Properties" });

      // ASSERT
      expect(trigger.querySelector(".icon--regular-cog")).toBeInTheDocument();
      expect(trigger).toHaveAttribute("aria-expanded", "true");

      // ACT
      await userEvent.click(trigger);

      // ASSERT
      expect(trigger).toHaveAttribute("aria-expanded", "false");
      expect(screen.queryByRole("complementary", { name: "Properties" })).not.toBeInTheDocument();
    });

    it("starts a panel closed with open, and its trigger opens it", async () => {
      // ARRANGE
      render(
        {
          components: { MtPage, MtPanel },
          data: () => ({ breadcrumbs }),
          template: `
            <mt-page :breadcrumbs="breadcrumbs">
              <p>Canvas</p>
              <template #panel-end>
                <mt-panel label="Properties" closable :open="false">
                  <aside aria-label="Properties">Fields</aside>
                </mt-panel>
              </template>
            </mt-page>
          `,
        },
        { global: { components: { "router-link": RouterLinkStub } } },
      );
      const trigger = screen.getByRole("button", { name: "Toggle Properties" });

      // ASSERT
      expect(trigger).toHaveAttribute("aria-expanded", "false");
      expect(screen.queryByRole("complementary", { name: "Properties" })).not.toBeInTheDocument();

      // ACT
      await userEvent.click(trigger);

      // ASSERT
      expect(trigger).toHaveAttribute("aria-expanded", "true");
      expect(screen.getByRole("complementary", { name: "Properties" })).toBeInTheDocument();
    });

    it("closes its open drawer when a navigation leads to another path", async () => {
      // ARRANGE
      stubResizeObserver(500);
      const router = createFakeRouter();
      render(MtPage, {
        props: { breadcrumbs },
        slots: {
          default: "<p>Order</p>",
          "panel-start": () =>
            h(MtPanel, { label: "Orders" }, () => h("nav", { "aria-label": "Orders" }, "List")),
        },
        global: {
          components: { "router-link": RouterLinkStub },
          plugins: [routerPlugin(router)],
        },
      });
      const trigger = await screen.findByRole("button", { name: "Toggle Orders" });
      await userEvent.click(trigger);
      expect(trigger).toHaveAttribute("aria-expanded", "true");

      // ACT
      router.completeNavigation("/orders/2", "/orders/1");
      await nextTick();

      // ASSERT
      expect(trigger).toHaveAttribute("aria-expanded", "false");
    });

    it("keeps its layout while it is hidden", async () => {
      // ARRANGE
      const observer = stubResizeObserver(1200);
      render(MtPage, {
        props: { breadcrumbs },
        slots: { "panel-start": () => h(MtPanel, { label: "Orders" }, () => h("p", "List")) },
        global: { components: { "router-link": RouterLinkStub } },
      });
      await nextTick();

      // ACT: a hidden page has a width of 0
      observer.resize(0);
      await nextTick();

      // ASSERT
      expect(screen.queryByRole("button", { name: "Toggle Orders" })).not.toBeInTheDocument();
    });
  });

  describe("usePage", () => {
    const ShowProperties: Component = {
      setup() {
        const page = usePage();

        return () => h("button", { onClick: page.open.bind(null, "end") }, "Show properties");
      },
    };

    function renderPageWithProperties() {
      return render(MtPage, {
        props: { breadcrumbs },
        slots: {
          default: () => h(ShowProperties),
          "panel-end": () =>
            h(MtPanel, { label: "Properties", open: false }, () =>
              h("aside", { "aria-label": "Properties" }, "Fields"),
            ),
        },
        global: { components: { "router-link": RouterLinkStub } },
      });
    }

    it("opens a panel next to the content from a component inside the page", async () => {
      // ARRANGE
      renderPageWithProperties();

      // ACT
      await userEvent.click(screen.getByRole("button", { name: "Show properties" }));

      // ASSERT
      expect(screen.getByRole("complementary", { name: "Properties" })).toBeInTheDocument();
    });

    it("exposes the controls through a template ref", async () => {
      // ARRANGE
      const page = shallowRef<MtPageContext>();
      render(
        () =>
          h(
            MtPage,
            { ref: page, breadcrumbs },
            {
              default: () => h("p", "Canvas"),
              "panel-end": () =>
                h(MtPanel, { label: "Properties", open: false }, () =>
                  h("aside", { "aria-label": "Properties" }, "Fields"),
                ),
            },
          ),
        { global: { components: { "router-link": RouterLinkStub } } },
      );
      await nextTick();

      // ACT
      page.value?.open("end");
      await nextTick();

      // ASSERT
      expect(screen.getByRole("complementary", { name: "Properties" })).toBeInTheDocument();
    });

    it("reports a panel without an mt-panel as open only while it has content", async () => {
      // ARRANGE
      const hasFields = ref(false);
      const EndState: Component = {
        setup() {
          const page = usePage();

          return () => h("output", `end:${String(page.isOpen("end"))}`);
        },
      };
      render(MtPage, {
        props: { breadcrumbs },
        slots: {
          default: () => h(EndState),
          "panel-end": () => (hasFields.value ? h("div", "Fields") : createCommentVNode("v-if")),
        },
        global: { components: { "router-link": RouterLinkStub } },
      });
      await nextTick();

      // ASSERT
      expect(screen.getByRole("status")).toHaveTextContent("end:false");

      // ACT
      hasFields.value = true;
      await nextTick();

      // ASSERT
      expect(screen.getByRole("status")).toHaveTextContent("end:true");

      // ACT
      hasFields.value = false;
      await nextTick();

      // ASSERT
      expect(screen.getByRole("status")).toHaveTextContent("end:false");
    });
  });

  describe("breadcrumb", () => {
    it("shows only the current page on a compact page", async () => {
      // ARRANGE
      stubResizeObserver(390);

      // ACT
      renderPage();

      // ASSERT
      const trail = screen.getByRole("navigation", { name: "Breadcrumb" });
      await waitFor(() => expect(within(trail).queryByText("Content")).not.toBeInTheDocument());
      expect(within(trail).getByText("Shopping Experiences")).toBeInTheDocument();
    });
  });

  describe("shell triggers", () => {
    function renderPageInApp(page: () => unknown) {
      return render(MtApp, {
        slots: {
          navigation: () => h("nav", { "aria-label": "Main" }, "Orders"),
          default: page,
          sidebar: () => h("aside", { "aria-label": "Details" }, "Tools"),
        },
        global: { components: { "router-link": RouterLinkStub } },
      });
    }

    beforeEach(() => {
      stubMatchMedia(390);
    });

    it("shows the buttons of the header in order, with the shell's triggers on the outside", async () => {
      // ACT
      renderPageInApp(() =>
        h(
          MtPage,
          { breadcrumbs, closable: true, breakpoint: 0 },
          {
            actions: () => h("button", "Save"),
            "panel-start": () => h(MtPanel, { label: "Blocks", closable: true }, () => "Blocks"),
            "panel-end": () => h(MtPanel, { label: "Fields", closable: true }, () => "Fields"),
          },
        ),
      );
      await screen.findByRole("button", { name: "Toggle Navigation" });

      // ASSERT
      const buttons = within(screen.getByRole("banner")).getAllByRole("button");
      expect(buttons.map((button) => button.ariaLabel ?? button.textContent)).toEqual([
        "Toggle Navigation",
        "Close",
        "Toggle Blocks",
        "Save",
        "Toggle Fields",
        "Toggle Sidebar",
      ]);
    });

    it("shows no triggers for panels that the view hides", async () => {
      // ARRANGE
      const FullScreenView: Component = {
        setup() {
          useAppRegions({ navigation: false, sidebar: false });
          return () => h(MtPage, { breadcrumbs, closable: true });
        },
      };

      // ACT
      renderPageInApp(() => h(FullScreenView));
      await screen.findByRole("button", { name: "Close" });

      // ASSERT
      expect(screen.queryByRole("button", { name: "Toggle Navigation" })).not.toBeInTheDocument();
      expect(screen.queryByRole("button", { name: "Toggle Sidebar" })).not.toBeInTheDocument();
    });

    it("renders the header for the shell's triggers alone", async () => {
      // ACT
      renderPageInApp(() => h(MtPage));

      // ASSERT
      expect(await screen.findByRole("button", { name: "Toggle Navigation" })).toBeInTheDocument();
    });
  });
});
