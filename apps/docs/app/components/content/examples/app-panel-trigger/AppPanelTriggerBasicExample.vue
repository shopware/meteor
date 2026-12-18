<script setup lang="ts">
import {
  MtApp,
  MtAppPanelTrigger,
  MtPanel,
  MtText,
} from "@shopware-ag/meteor-component-library";
</script>

<template>
  <!-- Only for this documentation page: the shell fills the viewport, so the
       fixed height and the breakpoint of 0, which turns off the mobile layout,
       make it fit here. Leave both out in your application. -->
  <mt-app style="--mt-app-height: 400px" :breakpoint="0">
    <template #header>
      <div class="custom-header">
        <mt-text as="span" size="xs" weight="semibold">Orders</mt-text>
        <mt-app-panel-trigger panel="sidebar" />
      </div>
    </template>

    <placeholder-slot name="default" inset />

    <template #sidebar>
      <mt-panel label="Assistant" icon="regular-sparkles" closable>
        <placeholder-slot name="sidebar" inset />
      </mt-panel>
    </template>
  </mt-app>
</template>

<style scoped>
.custom-header {
  display: flex;
  gap: var(--scale-size-8);
  align-items: center;
  padding: var(--scale-size-8) var(--scale-size-12);
}

.custom-header > :first-child {
  flex: 1;
}
</style>
