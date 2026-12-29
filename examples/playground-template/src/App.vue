<script setup lang="ts">
import { RouterView } from "vue-router";
import { MtApp } from "@shopware-ag/meteor-component-library";
import AppNavigation from "./components/AppNavigation.vue";
</script>

<template>
  <mt-app show-loading-bar>
    <template #navigation>
      <AppNavigation />
    </template>

    <RouterView />
  </mt-app>
</template>
