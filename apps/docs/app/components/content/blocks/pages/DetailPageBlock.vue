<script setup lang="ts">
import {
  MtApp,
  MtContentHeader,
  MtPage,
  MtPanel,
  type BreadcrumbItem,
} from "@shopware-ag/meteor-component-library";

const breadcrumbs: BreadcrumbItem[] = [
  { label: "Products", to: "/products", icon: "products" },
  { label: "Running shoe Aero" },
];
</script>

<template>
  <mt-app>
    <template #navigation>
      <placeholder-slot name="App: navigation" style="width: 320px" />
    </template>

    <!-- The page: copy it into a route of your application, without the shell around it. -->
    <mt-page width="l" :breadcrumbs="breadcrumbs">
      <template #actions>
        <placeholder-slot name="Page: actions" />
      </template>

      <div class="stack">
        <mt-content-header heading="Running shoe Aero">
          <template #actions>
            <placeholder-slot name="Content Header: actions" />
          </template>

          <placeholder-slot name="Content Header: default" />
        </mt-content-header>

        <placeholder-slot name="Page: default" style="height: 24rem" />
      </div>

      <template #panel-end>
        <mt-panel label="Details">
          <placeholder-slot name="Page: panel-end" inset />
        </mt-panel>
      </template>
    </mt-page>
  </mt-app>
</template>

<style scoped>
.stack {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: var(--scale-size-16);
  align-content: start;
}
</style>
