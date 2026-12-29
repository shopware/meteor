<script setup lang="ts">
import {
  MtNavigation,
  type NavigationSection,
} from "@shopware-ag/meteor-component-library";

const sections: NavigationSection[] = [
  {
    heading: "Sales",
    items: [
      { label: "Orders", icon: "shopping-bag", active: true },
      { label: "Customers", icon: "users" },
    ],
  },
  {
    heading: "System",
    items: [
      { label: "Extensions", icon: "plug" },
      { label: "Settings", icon: "cog" },
    ],
  },
];
</script>

<template>
  <mt-navigation style="width: 15rem; height: 320px" :sections="sections" />
</template>
