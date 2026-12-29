<script setup lang="ts">
import { ref } from "vue";
import {
  MtButton,
  MtPage,
  MtPanel,
} from "@shopware-ag/meteor-component-library";

const isDetailsOpen = ref(false);
</script>

<template>
  <!-- Only for this documentation page: the breakpoint of 0 turns off the mobile
       layout, in which panels are drawers. Leave it out in your application. -->
  <div style="height: 320px">
    <mt-page
      :breadcrumbs="[{ label: 'Orders', icon: 'shopping-bag' }]"
      :breakpoint="0"
    >
      <template #actions>
        <mt-button
          variant="secondary"
          size="default"
          @click="isDetailsOpen = !isDetailsOpen"
        >
          {{ isDetailsOpen ? "Hide details" : "Show details" }}
        </mt-button>
      </template>

      <placeholder-slot name="default" />

      <template #panel-end>
        <mt-panel v-model:open="isDetailsOpen" label="Details">
          <placeholder-slot name="panel-end" inset />
        </mt-panel>
      </template>
    </mt-page>
  </div>
</template>
