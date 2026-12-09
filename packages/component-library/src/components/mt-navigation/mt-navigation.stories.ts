import type { StoryObj } from "@storybook/vue3";
import { markRaw, ref } from "vue";
import MtNavigation from "./mt-navigation.vue";
import MtBadge from "../mt-badge/mt-badge.vue";
import MtBanner from "../mt-banner/mt-banner.vue";
import type { SlottedMeta } from "@/_internal/story-helper";
import type { NavigationItem, NavigationSection } from "./mt-navigation.vue";
import { StoryLink } from "./mt-navigation.story-helper";

export type MtNavigationMeta = SlottedMeta<
  typeof MtNavigation,
  "_storybook_internal_show_experimental_warning_"
>;

/**
 * Sample navigation resembling a shop administration.
 */
const shopItems: NavigationItem[] = [
  { label: "Dashboard", icon: "home", to: { name: "dashboard.index" } },
  {
    label: "Products",
    icon: "products",
    children: [
      { label: "Overview", to: { name: "product.index" } },
      { label: "Reviews", to: { name: "review.index" } },
      { label: "Categories", to: { name: "category.index" } },
      { label: "Manufacturers", to: { name: "manufacturer.index" } },
    ],
  },
  { label: "Orders", icon: "shopping-bag", to: { name: "order.index" } },
  { label: "Customers", icon: "users", to: { name: "customer.index" } },
  {
    label: "Content",
    icon: "content",
    children: [
      { label: "Shopping Experiences", to: { name: "cms.index" } },
      { label: "Media", to: { name: "media.index" } },
    ],
  },
  {
    label: "Marketing",
    icon: "megaphone",
    children: [
      { label: "Promotions", to: { name: "promotion.index" } },
      { label: "Newsletter recipients", to: { name: "newsletter.index" } },
    ],
  },
];

const systemItems: NavigationItem[] = [
  {
    label: "Extensions",
    icon: "plug",
    children: [
      { label: "My extensions", to: { name: "extension.my-extensions" } },
      { label: "Store", to: { name: "extension.store" } },
    ],
  },
  { label: "Settings", icon: "cog", to: { name: "settings.index" } },
  { label: "Docs", href: "https://docs.shopware.com", target: "_blank" },
];

/**
 * Sample navigation whose submenus hold submenus of their own, using all three levels.
 */
const nestedItems: NavigationItem[] = [
  { label: "Dashboard", icon: "home", to: { name: "dashboard.index" } },
  {
    label: "Products",
    icon: "products",
    children: [
      { label: "Overview", to: { name: "product.index" } },
      { label: "Reviews", to: { name: "review.index" } },
      {
        label: "Categories",
        children: [
          { label: "All categories", to: { name: "category.index" } },
          { label: "Dynamic product groups", to: { name: "product-stream.index" } },
        ],
      },
      { label: "Manufacturers", to: { name: "manufacturer.index" } },
    ],
  },
  {
    label: "Settings",
    icon: "cog",
    children: [
      {
        label: "Shop",
        children: [
          { label: "Basic information", to: { name: "basic-information.index" } },
          { label: "Languages", to: { name: "language.index" } },
          { label: "Currencies", to: { name: "currency.index" } },
        ],
      },
      {
        label: "System",
        children: [
          { label: "Users & permissions", to: { name: "user.index" } },
          { label: "Integrations", to: { name: "integration.index" } },
        ],
      },
    ],
  },
];

function routeName(item: NavigationItem) {
  // Reads the route name of an item, if it links to a route
  return (item.to as { name?: string } | undefined)?.name;
}

/**
 * Renders the navigation with a fake current route that follows the clicked item, so the active
 * state changes like in an application. `sourceCode` is what the docs show, `slotContent` is
 * rendered inside the navigation and `initialRoute` is the route the story starts on.
 */
function createStory(
  sections: NavigationSection[],
  sourceCode: string,
  slotContent = "",
  initialRoute = "product.index",
) {
  // Builds a story matching the static sections against the fake current route
  return {
    render: (args) => ({
      components: { MtNavigation, MtBadge, MtBanner },
      setup() {
        const current = ref(initialRoute);

        function isActive(item: NavigationItem) {
          // Matches the item against the fake current route, like an application would
          return routeName(item) === current.value;
        }

        function onNavigate(item: NavigationItem) {
          // Moves the fake current route to the clicked item
          const name = routeName(item);

          if (name) {
            current.value = name;
          }
        }

        return { args, sections, isActive, onNavigate, badges };
      },
      template: `
      <mt-banner
          v-if="args._storybook_internal_show_experimental_warning_"
          title="Experimental component"
          variant="attention"
      >
        This component is currently in an experimental state and may undergo frequent
        changes. Please use it with discretion and be prepared for potential updates
        that could impact its functionality, appearance, or behavior. We welcome
        feedback, which can be submitted in the GitHub Discussions of the
        Meteor Component Library.
      </mt-banner>

      <mt-navigation v-bind="args" :sections="sections" :is-active="isActive" @navigate="onNavigate">${slotContent}</mt-navigation>`,
    }),
    parameters: {
      docs: {
        source: {
          code: sourceCode.trim(),
        },
      },
    },
  } satisfies MtNavigationStory;
}

const defaultSource = `
<mt-navigation :sections="sections" :is-active="isActive" @navigate="onNavigate" />

<script setup lang="ts">
import { useRoute, type RouteLocationNamedRaw } from "vue-router";
import type { NavigationItem, NavigationSection } from "@shopware-ag/meteor-component-library";

const route = useRoute();

function isActive(item: NavigationItem) {
  return (item.to as RouteLocationNamedRaw | undefined)?.name === route.name;
}

const sections: NavigationSection[] = [
  {
    items: [
      { label: "Dashboard", icon: "home", to: { name: "dashboard.index" } },
      {
        label: "Products",
        icon: "products",
        children: [
          { label: "Overview", to: { name: "product.index" } },
          { label: "Reviews", to: { name: "review.index" } },
          { label: "Categories", to: { name: "category.index" } },
        ],
      },
      { label: "Docs", href: "https://docs.shopware.com", target: "_blank" },
    ],
  },
];
</script>`;

const sectionsSource = `
<mt-navigation :sections="sections" :is-active="isActive" @navigate="onNavigate" />

<script setup lang="ts">
import { useRoute, type RouteLocationNamedRaw } from "vue-router";
import type { NavigationItem, NavigationSection } from "@shopware-ag/meteor-component-library";

const route = useRoute();

function isActive(item: NavigationItem) {
  return (item.to as RouteLocationNamedRaw | undefined)?.name === route.name;
}

const sections: NavigationSection[] = [
  {
    header: "Shop",
    items: [
      { label: "Dashboard", icon: "home", to: { name: "dashboard.index" } },
      { label: "Orders", icon: "shopping-bag", to: { name: "order.index" } },
    ],
  },
  {
    header: "System",
    items: [
      { label: "Settings", icon: "cog", to: { name: "settings.index" } },
    ],
  },
];
</script>`;

const nestedSource = `
<mt-navigation :sections="sections" :is-active="isActive" @navigate="onNavigate" />

<script setup lang="ts">
import { useRoute, type RouteLocationNamedRaw } from "vue-router";
import type { NavigationItem, NavigationSection } from "@shopware-ag/meteor-component-library";

const route = useRoute();

function isActive(item: NavigationItem) {
  return (item.to as RouteLocationNamedRaw | undefined)?.name === route.name;
}

const sections: NavigationSection[] = [
  {
    items: [
      {
        label: "Settings",
        icon: "cog",
        children: [
          {
            label: "Shop",
            children: [
              { label: "Basic information", to: { name: "basic-information.index" } },
              { label: "Languages", to: { name: "language.index" } },
            ],
          },
          {
            label: "System",
            children: [
              { label: "Users & permissions", to: { name: "user.index" } },
            ],
          },
        ],
      },
    ],
  },
];
</script>`;

const badgesSource = `
<mt-navigation :sections="sections" :is-active="isActive" @navigate="onNavigate">
  <template #suffix="{ item }">
    <mt-badge v-if="badges[item.label]" :variant="badges[item.label].variant">
      {{ badges[item.label].text }}
    </mt-badge>
  </template>
</mt-navigation>

<script setup lang="ts">
const badges = {
  Orders: { text: "12", variant: "critical" },
  Reviews: { text: "3", variant: "attention" },
  Marketing: { text: "2", variant: "info" },
  Promotions: { text: "New", variant: "info" },
};
</script>`;

/**
 * Badges shown in the `suffix` slot of the badge story, keyed by item label.
 */
const badges: Record<string, { text: string; variant: "critical" | "attention" | "info" }> = {
  Orders: { text: "12", variant: "critical" },
  Reviews: { text: "3", variant: "attention" },
  Marketing: { text: "2", variant: "info" },
  Promotions: { text: "New", variant: "info" },
};

const meta: MtNavigationMeta = {
  title: "Components/Navigation",
  component: MtNavigation,
  args: {
    // markRaw: a component object stored in reactive args would be made reactive otherwise
    linkComponent: markRaw(StoryLink),
    // TODO: can be removed when component is not experimental anymore
    _storybook_internal_show_experimental_warning_: false,
  },
  argTypes: {
    // TODO: can be removed when component is not experimental anymore
    _storybook_internal_show_experimental_warning_: {
      table: {
        disable: true,
      },
    },
    sections: { control: false },
    linkComponent: { control: false },
    isActive: { control: false },
    orientation: {
      control: { type: "inline-radio" },
      options: ["vertical", "horizontal"],
    },
  },
  ...createStory([{ items: [...shopItems, ...systemItems] }], defaultSource),
};

export default meta;

export type MtNavigationStory = StoryObj<MtNavigationMeta>;

/**
 * A single section without a header holds all items. The item matched by `isActive` opens its ancestors.
 */
export const Default: MtNavigationStory = {
  args: {
    _storybook_internal_show_experimental_warning_: true,
  },
};

/**
 * Several sections, each with a `header` above its items.
 */
export const Sections: MtNavigationStory = createStory(
  [
    { header: "Shop", items: shopItems },
    { header: "System", items: systemItems },
  ],
  sectionsSource,
);

/**
 * The `suffix` slot renders after the label of every item and receives the item as `item`, e.g. to
 * show an `mt-badge` with a counter or a hint on chosen items.
 */
export const Badges: MtNavigationStory = createStory(
  [
    { header: "Shop", items: shopItems },
    { header: "System", items: systemItems },
  ],
  badgesSource,
  `<template #suffix="{ item }">
    <mt-badge v-if="badges[item.label]" :variant="badges[item.label].variant">
      {{ badges[item.label].text }}
    </mt-badge>
  </template>`,
);

/**
 * Submenus can hold submenus of their own, up to three levels in total. An item with nested items
 * opens and closes them and isn't a link itself.
 */
export const NestedSubmenus: MtNavigationStory = createStory(
  [{ items: nestedItems }],
  nestedSource,
  "",
  "language.index",
);

const horizontalSource = `
<mt-navigation orientation="horizontal" :sections="sections" :is-active="isActive" @navigate="onNavigate" />`;

/**
 * The shop navigation, ending in an external link.
 */
const flatShopItems: NavigationItem[] = [
  ...shopItems,
  { label: "Docs", icon: "regular-books", href: "https://docs.shopware.com", target: "_blank" },
];

/**
 * With `orientation="horizontal"` the top-level items run in a line. An item with nested items opens
 * them in a floating panel when hovered, or when clicked with the keyboard or touch.
 */
export const Horizontal: MtNavigationStory = {
  ...createStory([{ items: flatShopItems }], horizontalSource),
  args: {
    orientation: "horizontal",
  },
};

/**
 * Submenus inside the floating panel open and close inline, up to three levels in total.
 */
export const HorizontalNestedSubmenus: MtNavigationStory = {
  ...createStory([{ items: nestedItems }], horizontalSource, "", "language.index"),
  args: {
    orientation: "horizontal",
  },
};

const horizontalBadgesSource = `
<mt-navigation orientation="horizontal" :sections="sections" :is-active="isActive" @navigate="onNavigate">
  <template #suffix="{ item }">
    <mt-badge v-if="badges[item.label]" :variant="badges[item.label].variant">
      {{ badges[item.label].text }}
    </mt-badge>
  </template>
</mt-navigation>`;

/**
 * The `suffix` slot works the same in a horizontal navigation, on the top-level items and on the
 * items inside their floating panels.
 */
export const HorizontalBadges: MtNavigationStory = {
  ...createStory(
    [{ items: shopItems }],
    horizontalBadgesSource,
    `<template #suffix="{ item }">
    <mt-badge v-if="badges[item.label]" :variant="badges[item.label].variant">
      {{ badges[item.label].text }}
    </mt-badge>
  </template>`,
  ),
  args: {
    orientation: "horizontal",
  },
};
