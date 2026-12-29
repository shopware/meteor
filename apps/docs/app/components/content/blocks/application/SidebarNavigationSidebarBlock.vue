<script setup lang="ts">
import {
  MtActionMenuGroup,
  MtActionMenuItem,
  MtApp,
  MtAppSidebar,
  MtBrand,
  MtPage,
  MtPanel,
  MtUserMenu,
  type BreadcrumbItem,
  type NavigationSection,
} from "@shopware-ag/meteor-component-library";

// The main navigation of the application. `active` marks the current page in
// this preview. With Vue Router, leave it out: the navigation finds the page.
const sections: NavigationSection[] = [
  {
    items: [
      { label: "Dashboard", icon: "dashboard", to: "/", active: true },
      { label: "Orders", icon: "shopping-bag", to: "/orders" },
      {
        label: "Products",
        icon: "products",
        children: [
          { label: "Overview", to: "/products" },
          { label: "Categories", to: "/categories" },
        ],
      },
      { label: "Customers", icon: "users", to: "/customers" },
      { label: "Settings", icon: "cog", to: "/settings" },
    ],
  },
];

const breadcrumbs: BreadcrumbItem[] = [
  { label: "Dashboard", icon: "dashboard" },
];
</script>

<template>
  <mt-app>
    <template #navigation>
      <mt-panel resizable>
        <mt-app-sidebar :sections="sections">
          <template #header>
            <mt-brand heading="Shopware" subheading="Meteor" />
          </template>

          <template #footer>
            <mt-user-menu name="Jane Doe" subheading="Administrator">
              <mt-action-menu-group>
                <mt-action-menu-item icon="sign-out" variant="critical">
                  Log out
                </mt-action-menu-item>
              </mt-action-menu-group>
            </mt-user-menu>
          </template>
        </mt-app-sidebar>
      </mt-panel>
    </template>

    <mt-page width="l" :breadcrumbs="breadcrumbs">
      <placeholder-slot style="height: 24rem" />
    </mt-page>

    <template #sidebar>
      <mt-panel label="Assistant" icon="regular-sparkles" closable resizable>
        <placeholder-slot name="sidebar" inset />
      </mt-panel>
    </template>
  </mt-app>
</template>
