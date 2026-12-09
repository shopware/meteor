<script setup lang="ts">
import MtInlineAlert from "@shopware-ag/meteor-component-library/MtInlineAlert";
</script>

<template>
  <mt-inline-alert variant="neutral">This product has no variants yet.</mt-inline-alert>
  <mt-inline-alert variant="info">Changes to the price apply to new orders only.</mt-inline-alert>
  <mt-inline-alert variant="attention">Only 3 items are left in stock.</mt-inline-alert>
  <mt-inline-alert variant="critical">Customers cannot buy this product because it has no price.</mt-inline-alert>
  <mt-inline-alert variant="positive">The domain is verified.</mt-inline-alert>
</template>
