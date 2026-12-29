<script setup lang="ts">
import { MtApp, MtPage, MtPanel } from "@shopware-ag/meteor-component-library";
</script>

<template>
  <!-- Only for this documentation page: the shell fills the viewport, so the
       fixed height and the breakpoint of 0, which turns off the mobile layout,
       make it fit here. Leave both out in your application. -->
  <mt-app style="--mt-app-height: 400px" :breakpoint="0">
    <template #navigation>
      <mt-panel closable>
        <placeholder-slot name="navigation" inset />
      </mt-panel>
    </template>

    <mt-page :breadcrumbs="[{ label: 'Orders', icon: 'shopping-bag' }]">
      <placeholder-slot name="default" />
    </mt-page>

    <template #sidebar>
      <mt-panel
        label="Assistant"
        icon="regular-sparkles"
        closable
        :open="false"
      >
        <placeholder-slot name="sidebar" inset />
      </mt-panel>
    </template>
  </mt-app>
</template>
