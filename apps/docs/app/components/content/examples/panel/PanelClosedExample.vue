<script setup lang="ts">
import { MtPage, MtPanel } from "@shopware-ag/meteor-component-library";
</script>

<template>
  <!-- Only for this documentation page: the breakpoint of 0 turns off the mobile
       layout, in which panels are drawers. Leave it out in your application. -->
  <div style="height: 320px">
    <mt-page
      :breadcrumbs="[{ label: 'Workflows', icon: 'flow' }]"
      :breakpoint="0"
    >
      <placeholder-slot name="default" />

      <template #panel-end>
        <mt-panel label="Settings" icon="regular-cog" closable :open="false">
          <placeholder-slot name="panel-end" inset />
        </mt-panel>
      </template>
    </mt-page>
  </div>
</template>
