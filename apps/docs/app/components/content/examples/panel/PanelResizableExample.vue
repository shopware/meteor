<script setup lang="ts">
import { MtPage, MtPanel } from "@shopware-ag/meteor-component-library";
</script>

<template>
  <!-- Only for this documentation page: the breakpoint of 0 turns off the mobile
       layout, in which panels are drawers. Leave it out in your application. -->
  <div style="height: 320px">
    <mt-page
      :breadcrumbs="[{ label: 'Products', icon: 'products' }]"
      :breakpoint="0"
    >
      <template #panel-start>
        <mt-panel label="Filters" closable resizable>
          <placeholder-slot name="panel-start" inset />
        </mt-panel>
      </template>

      <placeholder-slot name="default" />
    </mt-page>
  </div>
</template>
