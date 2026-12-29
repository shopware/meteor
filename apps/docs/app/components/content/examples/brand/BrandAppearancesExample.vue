<script setup lang="ts">
import { MtBrand } from "@shopware-ag/meteor-component-library";
</script>

<template>
  <div>
    <div
      style="
        padding: var(--scale-size-16);
        background-color: var(--color-elevation-surface-default);
      "
    >
      <mt-brand
        heading="Shopware Payments"
        variant="payments"
        appearance="primary"
      />
    </div>

    <!-- `secondary` is made for dark backgrounds, shown here with the dark theme. -->
    <div
      data-theme="dark"
      style="
        padding: var(--scale-size-16);
        background-color: var(--color-elevation-surface-default);
      "
    >
      <mt-brand
        heading="Shopware Payments"
        variant="payments"
        appearance="secondary"
      />
    </div>
  </div>
</template>
