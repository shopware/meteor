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
      { id: "dashboard", label: "Dashboard", icon: "home", to: "/" },
      {
        label: "Products",
        icon: "products",
        children: [
          { id: "products", label: "Overview", to: "/products" },
          { id: "categories", label: "Categories", to: "/categories" },
        ],
      },
      {
        label: "Content",
        icon: "content",
        children: [
          { id: "cms", label: "Shopping Experiences", to: "/cms" },
          { id: "media", label: "Media", to: "/media" },
        ],
      },
      { id: "orders", label: "Orders", icon: "shopping-bag", to: "/orders" },
    ],
  },
];

// The example has no routes, so it passes the `id` of the current item as
// `active-item`. With Vue Router, the navigation finds the page on its own.
const activeItem = ref("products");

function onItemClick(item: NavigationItem) {
  if (item.id) activeItem.value = item.id;
}
</script>

<template>
  <mt-navigation
    orientation="horizontal"
    :sections="sections"
    :link-component="DemoLink"
    :active-item="activeItem"
    @item-click="onItemClick"
  />
</template>
