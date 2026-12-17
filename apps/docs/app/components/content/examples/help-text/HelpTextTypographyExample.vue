<script setup lang="ts">
import MtHelpText from "@shopware-ag/meteor-component-library/MtHelpText";
import MtText from "@shopware-ag/meteor-component-library/MtText";
</script>

<template>
  <mt-text size="l" weight="semibold">
    <mt-help-text
      label="Gross revenue"
      text="The total revenue before returns, discounts, and taxes"
    />
  </mt-text>

  <mt-text size="xs" color="color-text-secondary-default">
    Shipping costs depend on the
    <mt-help-text
      label="package weight"
      text="The combined weight of all products in the order, including packaging"
    />.
  </mt-text>
</template>
