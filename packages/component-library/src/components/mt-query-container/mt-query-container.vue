<template>
  <div class="mt-query-container" :style="containerName ? { containerName } : undefined">
    <slot />
  </div>
</template>

<script setup lang="ts">
withDefaults(
  defineProps<{
    /**
     * A name for the container, so responsive values can target it with
     * `@container <name> (inline-size > 500px) ...`. Without a name, values
     * are evaluated against the nearest query container.
     */
    containerName?: string;
  }>(),
  {
    containerName: "",
  },
);

defineSlots<{
  /**
   * The content whose responsive values are evaluated against the width of
   * this container.
   */
  default?: null;
}>();
</script>

<style>
.mt-query-container {
  container-type: inline-size;
}
</style>
