<script setup lang="ts">
import { MtPage, MtPanel } from "@shopware-ag/meteor-component-library";
</script>

<template>
  <div style="height: 400px; resize: horizontal; overflow: hidden">
    <mt-page :breadcrumbs="[{ label: 'Products', icon: 'products' }]">
      <template #panel-start>
        <mt-panel label="Filters">
          <placeholder-slot name="panel-start" inset />
        </mt-panel>
      </template>

      <placeholder-slot name="default" />

      <template #panel-end>
        <mt-panel label="Details">
          <placeholder-slot name="panel-end" inset />
        </mt-panel>
      </template>
    </mt-page>
  </div>
</template>
