<script setup lang="ts">
import MtGrid from "@shopware-ag/meteor-component-library/MtGrid";
import MtGridItem from "@shopware-ag/meteor-component-library/MtGridItem";
import MtText from "@shopware-ag/meteor-component-library/MtText";

const rows = [
  { span: 12, count: 1, label: "Full width (12 columns)" },
  { span: 6, count: 2, label: "Half width (6 columns)" },
  { span: 4, count: 3, label: "Third width (4 columns)" },
];
</script>

<template>
  <mt-grid grid-template-columns="repeat(12, 1fr)" gap="base">
    <template v-for="row in rows" :key="row.span">
      <mt-grid-item
        v-for="n in row.count"
        :key="n"
        :grid-column="`span ${row.span}`"
        border="base"
        border-radius="base"
        padding="base"
      >
        <mt-text>{{ row.label }}</mt-text>
      </mt-grid-item>
    </template>
  </mt-grid>
</template>
