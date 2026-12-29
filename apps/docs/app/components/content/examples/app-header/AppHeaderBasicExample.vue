<script setup lang="ts">
import { defineComponent, h } from "vue";
import {
  MtActionMenuGroup,
  MtActionMenuItem,
  MtAppHeader,
  MtBrand,
  MtButton,
  MtIcon,
  MtUserMenu,
  type NavigationSection,
} from "@shopware-ag/meteor-component-library";

// Stands in for router-link, so the example stays on this page.
const DemoLink = defineComponent({
  props: { to: { type: String, required: true } },
  setup(_, { slots }) {
    return () =>
      h(
        "a",
        { href: "#", onClick: (event: MouseEvent) => event.preventDefault() },
        slots.default?.(),
      );
  },
});

const sections: NavigationSection[] = [
  {
    items: [
      { label: "Dashboard", icon: "home", to: "/", active: true },
      { label: "Orders", icon: "shopping-bag", to: "/orders" },
      {
        label: "Products",
        icon: "products",
        children: [
          { label: "Overview", to: "/products" },
          { label: "Categories", to: "/categories" },
        ],
      },
    ],
  },
];
</script>

<template>
  <!-- Only for this documentation page: the lower breakpoint keeps the desktop
       layout in the preview, which is narrower than the default breakpoint.
       Leave it out in your application. -->
  <div style="width: 100%; contain: inline-size">
    <mt-app-header
      :sections="sections"
      :link-component="DemoLink"
      :breakpoint="480"
    >
      <template #header-start>
        <mt-brand heading="Demo shop" subheading="Shopware" />
      </template>

      <template #actions>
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
  </div>
</template>
