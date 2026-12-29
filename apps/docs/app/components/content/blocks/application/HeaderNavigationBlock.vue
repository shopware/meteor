<script setup lang="ts">
import {
  MtActionMenuGroup,
  MtActionMenuItem,
  MtApp,
  MtAppHeader,
  MtBrand,
  MtButton,
  MtIcon,
  MtPage,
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
    ],
  },
];

const breadcrumbs: BreadcrumbItem[] = [
  { label: "Dashboard", icon: "dashboard" },
];
</script>

<template>
  <mt-app>
    <template #header>
      <mt-app-header :sections="sections">
        <template #header-start>
          <mt-brand heading="Shopware" subheading="Meteor" />
        </template>

        <template #actions>
          <mt-button variant="tertiary" size="default" square aria-label="Help">
            <template #iconFront>
              <mt-icon
                name="regular-question-circle"
                size="var(--scale-size-16)"
                decorative
              />
            </template>
          </mt-button>

          <mt-button
            variant="tertiary"
            size="default"
            square
            aria-label="Notifications"
          >
            <template #iconFront>
              <mt-icon
                name="regular-bell"
                size="var(--scale-size-16)"
                decorative
              />
            </template>
          </mt-button>
        </template>

        <template #header-end="{ isMobile }">
          <mt-user-menu
            name="Jane Doe"
            subheading="Administrator"
            :compact="!isMobile"
          >
            <mt-action-menu-group>
              <mt-action-menu-item icon="sign-out" variant="critical">
                Log out
              </mt-action-menu-item>
            </mt-action-menu-group>
          </mt-user-menu>
        </template>
      </mt-app-header>
    </template>

    <mt-page width="l" :breadcrumbs="breadcrumbs">
      <placeholder-slot style="height: 24rem" />
    </mt-page>
  </mt-app>
</template>
