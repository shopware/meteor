<script setup lang="ts">
import {
  MtBadge,
  MtNavigation,
  type NavigationSection,
} from "@shopware-ag/meteor-component-library";

const sections: NavigationSection[] = [
  {
    items: [
      { id: "dashboard", label: "Dashboard", icon: "home" },
      { id: "orders", label: "Orders", icon: "shopping-bag" },
      { id: "customers", label: "Customers", icon: "users" },
    ],
  },
];
</script>

<template>
  <mt-navigation style="width: 15rem; height: 240px" :sections="sections">
    <template #suffix="{ item }">
      <mt-badge v-if="item.id === 'orders'" variant="critical">12</mt-badge>
    </template>
  </mt-navigation>
</template>
