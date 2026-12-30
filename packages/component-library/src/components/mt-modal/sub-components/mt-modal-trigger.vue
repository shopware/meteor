<template>
  <component :is="as" @click="() => setIsOpen(true)">
    <template v-for="(_, name) in $slots" :key="name" #[name]="slotProps">
      <slot :name="name" v-bind="slotProps ?? {}" />
    </template>
  </component>
</template>

<script setup lang="ts">
import { type Component } from "vue";
import { useModalContext } from "../composables/useModalContext";

defineProps<{ as: Component | string }>();

const { setIsOpen } = useModalContext("mt-modal-trigger");
</script>
