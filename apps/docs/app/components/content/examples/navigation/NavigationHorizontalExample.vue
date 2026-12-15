<script setup lang="ts">
import { defineComponent, h, ref } from "vue";
import {
  MtNavigation,
  type NavigationItem,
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
      { label: "Dashboard", icon: "home", to: "/" },
      {
        label: "Products",
        icon: "products",
        children: [
          { label: "Overview", to: "/products" },
          { label: "Categories", to: "/categories" },
        ],
      },
      {
        label: "Content",
        icon: "content",
        children: [
          { label: "Shopping Experiences", to: "/cms" },
          { label: "Media", to: "/media" },
        ],
      },
      { label: "Orders", icon: "shopping-bag", to: "/orders" },
    ],
  },
];

// The example has no routes, so it keeps the current page itself and marks it
// with `is-active`. With Vue Router, the navigation finds the page on its own.
const currentPath = ref("/products");

function isActive(item: NavigationItem) {
  return item.to === currentPath.value;
}

function onNavigate(item: NavigationItem) {
  currentPath.value = item.to as string;
}
</script>

<template>
  <mt-navigation
    orientation="horizontal"
    :sections="sections"
    :link-component="DemoLink"
    :is-active="isActive"
    @navigate="onNavigate"
  />
</template>
