<script setup lang="ts">
import { ref } from "vue";
import MtUnitField from "@shopware-ag/meteor-component-library/MtUnitField";

const value = ref<number | null>(null);
const unit = ref("m" as const);
</script>

<template>
  <mt-unit-field
    v-model="value"
    v-model:default-unit="unit"
    label="Length"
    measurement-type="length"
    :error="{ detail: 'Enter a length.' }"
  />
</template>
