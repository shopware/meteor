<template>
  <div
    :class="['mt-grid-item', { 'mt-grid-item--full': span === 'full' }]"
    :style="span === 'full' ? undefined : { '--mt-grid-item-span': span }"
  >
    <slot />
  </div>
</template>

<script setup lang="ts">
withDefaults(
  defineProps<{
    /**
     * How many columns the item spans. `full` always takes the whole row.
     * When the grid stacks into a single column, every item takes the whole
     * row.
     */
    span?: number | "full";
  }>(),
  {
    span: 1,
  },
);

defineSlots<{
  /**
   * The content of the grid cell.
   */
  default?: null;
}>();
</script>

<style>
.mt-grid-item {
  grid-column: span var(--mt-grid-item-span, 1);
  min-width: 0;
}

.mt-grid-item--full {
  grid-column: 1 / -1;
}
</style>
