<script setup lang="ts">
import { computed, ref } from "vue";
import {
  MtActionMenuGroup,
  MtActionMenuItem,
  MtApp,
  MtAppSidebar,
  MtBadge,
  MtBrand,
  MtPage,
  MtPanel,
  MtSearch,
  MtText,
  MtUserMenu,
  type BreadcrumbItem,
  type NavigationItem,
  type NavigationSection,
} from "@shopware-ag/meteor-component-library";

// The main navigation of the application. `active` marks the current page in
// this preview. With Vue Router, leave it out: the navigation finds the page.
const sections: NavigationSection[] = [
  {
    heading: "Shop",
    items: [
      { label: "Dashboard", icon: "dashboard", to: "/", active: true },
      { id: "orders", label: "Orders", icon: "shopping-bag", to: "/orders" },
      {
        label: "Products",
        icon: "products",
        children: [
          { label: "Overview", to: "/products" },
          { label: "Categories", to: "/categories" },
          { label: "Reviews", to: "/reviews" },
        ],
      },
      { label: "Customers", icon: "users", to: "/customers" },
    ],
  },
  {
    heading: "Content",
    items: [
      { label: "Shopping Experiences", icon: "image-text", to: "/cms" },
      { label: "Media", icon: "image", to: "/media" },
    ],
  },
  {
    heading: "Marketing",
    items: [
      { label: "Promotions", icon: "discount", to: "/promotions" },
      { label: "Newsletter", icon: "envelope", to: "/newsletter" },
    ],
  },
  {
    heading: "System",
    items: [
      { label: "Extensions", icon: "plug", to: "/extensions" },
      { label: "Settings", icon: "cog", to: "/settings" },
    ],
  },
];

const term = ref("");

// Keeps the items whose label matches the search, and the groups with a matching child.
function filterItems(items: NavigationItem[]): NavigationItem[] {
  const needle = term.value.trim().toLowerCase();

  return items.flatMap((item) => {
    if (item.label.toLowerCase().includes(needle)) return [item];
    if (!("children" in item) || !item.children) return [];

    const children = filterItems(item.children);
    return children.length > 0 ? [{ ...item, children }] : [];
  });
}

const visibleSections = computed<NavigationSection[]>(() =>
  term.value.trim()
    ? sections
        .map((section) => ({ ...section, items: filterItems(section.items) }))
        .filter((section) => section.items.length > 0)
    : sections,
);

const breadcrumbs: BreadcrumbItem[] = [
  { label: "Dashboard", icon: "dashboard" },
];
</script>

<template>
  <mt-app>
    <template #navigation>
      <mt-panel closable resizable>
        <mt-app-sidebar :sections="visibleSections">
          <template #header>
            <mt-brand heading="Shopware" subheading="Meteor" />
          </template>

          <template #actions>
            <div class="sidebar-actions">
              <mt-search
                v-model="term"
                size="small"
                placeholder="Search pages"
              />

              <mt-text
                v-if="visibleSections.length === 0"
                size="xs"
                color="color-text-secondary-default"
              >
                No pages match "{{ term }}".
              </mt-text>

              <missing-feature title="Open groups" kind="prop" inline>
                Navigation only opens the group of the active page. A group with
                a match for the search stays closed, as there is no prop to open
                it.
              </missing-feature>
              <missing-feature title="Disabled items" kind="prop" inline>
                Navigation items have no disabled state, for pages people can
                see but not open.
              </missing-feature>
              <missing-feature title="Section actions" kind="slot" inline>
                Section headers are plain text. A button next to a header, such
                as one to add a page, has no place.
              </missing-feature>
            </div>
          </template>

          <template #suffix="{ item }">
            <mt-badge v-if="item.id === 'orders'" variant="neutral">
              12
            </mt-badge>
          </template>

          <template #footer>
            <div class="sidebar-end">
              <missing-feature title="Icon-only mode" kind="prop" inline>
                The panel can only close completely. A narrow mode that keeps
                the icons of the navigation is missing.
              </missing-feature>

              <mt-user-menu name="Jane Doe" subheading="Administrator">
                <mt-action-menu-group>
                  <mt-action-menu-item icon="sign-out" variant="critical">
                    Log out
                  </mt-action-menu-item>
                </mt-action-menu-group>
              </mt-user-menu>
            </div>
          </template>
        </mt-app-sidebar>
      </mt-panel>
    </template>

    <mt-page width="l" :breadcrumbs="breadcrumbs">
      <placeholder-slot style="height: 24rem" />
    </mt-page>
  </mt-app>
</template>

<style scoped>
.sidebar-actions,
.sidebar-end {
  display: grid;
  flex: 1;
  grid-template-columns: minmax(0, 1fr);
  gap: var(--scale-size-8);
  min-width: 0;
}

.sidebar-actions > .missing-feature,
.sidebar-end > .missing-feature {
  justify-self: start;
}
</style>
