import { markRaw } from "vue";
import MtAppSidebar from "../mt-app-sidebar.vue";
import MtUserMenu from "../../mt-user-menu/mt-user-menu.vue";
import MtBrand from "../../mt-brand/mt-brand.vue";
import MtActionMenuGroup from "../../mt-action-menu-group/mt-action-menu-group.vue";
import MtActionMenuItem from "../../mt-action-menu-item/mt-action-menu-item.vue";
import type { NavigationItem, NavigationSection } from "../../mt-navigation/mt-navigation.vue";
import { StoryLink } from "../../mt-navigation/mt-navigation.story-helper";

export const demoComponents = {
  MtAppSidebar,
  MtBrand,
  MtUserMenu,
  MtActionMenuGroup,
  MtActionMenuItem,
};

const shopItems: NavigationItem[] = [
  { label: "Dashboard", icon: "home", to: { name: "dashboard" }, active: true },
  { label: "Orders", icon: "shopping-bag", to: { name: "orders" } },
  {
    label: "Products",
    icon: "products",
    children: [
      { label: "Overview", to: { name: "products" } },
      { label: "Categories", to: { name: "categories" } },
      { label: "Manufacturers", to: { name: "manufacturers" } },
    ],
  },
  { label: "Customers", icon: "users", to: { name: "customers" } },
  {
    label: "Content",
    icon: "content",
    children: [
      { label: "Shopping Experiences", to: { name: "cms" } },
      { label: "Media", to: { name: "media" } },
    ],
  },
  {
    label: "Marketing",
    icon: "megaphone",
    children: [
      { label: "Promotions", to: { name: "promotions" } },
      { label: "Newsletter recipients", to: { name: "newsletter" } },
    ],
  },
  { label: "Analytics", icon: "chart-line", to: { name: "analytics" } },
  { label: "Sales channels", icon: "storefront", to: { name: "sales-channels" } },
  { label: "Shipping", icon: "truck", to: { name: "shipping" } },
  { label: "Payments", icon: "credit-card", to: { name: "payments" } },
];

const systemItems: NavigationItem[] = [
  {
    label: "Extensions",
    icon: "plug",
    children: [
      { label: "My extensions", to: { name: "my-extensions" } },
      { label: "Store", to: { name: "store" } },
    ],
  },
  { label: "Settings", icon: "cog", to: { name: "settings" } },
];

/**
 * A navigation tall enough to scroll inside the sidebar of the stories.
 */
export const demoSections: NavigationSection[] = [
  { items: shopItems },
  { header: "System", items: systemItems },
];

/**
 * A navigation short enough to fit into the sidebar of the stories without scrolling.
 */
export const shortDemoSections: NavigationSection[] = [{ items: shopItems.slice(0, 4) }];

/** Stands in for `router-link`, as Storybook has no router. */
export const demoLinkComponent = markRaw(StoryLink);

/** A brand in the start slot. */
export const demoStartTemplate = `
<mt-brand title="Demo shop" subtitle="Shopware" />`;

/** A user menu in the end slot. */
export const demoEndTemplate = `
<mt-user-menu name="Max Mustermann" subtitle="Administrator">
  <mt-action-menu-group>
    <mt-action-menu-item icon="sign-out" variant="critical">Log out</mt-action-menu-item>
  </mt-action-menu-group>
</mt-user-menu>`;
