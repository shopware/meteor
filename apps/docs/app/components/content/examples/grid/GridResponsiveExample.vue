<script setup lang="ts">
import MtGrid from "@shopware-ag/meteor-component-library/MtGrid";
import MtGridItem from "@shopware-ag/meteor-component-library/MtGridItem";
import MtQueryContainer from "@shopware-ag/meteor-component-library/MtQueryContainer";
import MtText from "@shopware-ag/meteor-component-library/MtText";

const widths = ["375px", "450px"];
</script>

<template>
  <mt-grid gap="large">
    <div v-for="width in widths" :key="width" :style="{ inlineSize: width }">
      <mt-text size="xs" color="color-text-secondary-default"
        >Container: {{ width }}</mt-text
      >
      <mt-query-container>
        <mt-grid
          grid-template-columns="@container (inline-size > 400px) 1fr 1fr 1fr, 1fr"
          gap="base"
        >
          <mt-grid-item
            v-for="n in 3"
            :key="n"
            padding="small"
            background="strong"
            border-radius="small"
          >
            <mt-text>Item {{ n }}</mt-text>
          </mt-grid-item>
        </mt-grid>
      </mt-query-container>
    </div>
  </mt-grid>
</template>
