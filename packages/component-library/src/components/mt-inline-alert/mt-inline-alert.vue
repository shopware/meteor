<template>
  <div class="mt-inline-alert" :class="`mt-inline-alert--${variant}`">
    <span class="mt-inline-alert__icon">
      <mt-icon :name="iconName" size="var(--scale-size-14)" decorative />
    </span>

    <div class="mt-inline-alert__content">
      <slot />
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from "vue";
import MtIcon from "../mt-icon/mt-icon.vue";

const props = withDefaults(
  defineProps<{
    /**
     * The semantic meaning of the message, which sets the icon and its color.
     *
     * @values neutral, info, attention, critical, positive
     */
    variant?: "neutral" | "info" | "attention" | "critical" | "positive";
  }>(),
  {
    variant: "neutral",
  },
);

defineSlots<{
  /** The message. Can contain inline elements such as links or tooltips. */
  default: () => unknown;
}>();

const variantIcons = {
  neutral: "solid-info-circle",
  info: "solid-info-circle",
  attention: "solid-exclamation-triangle",
  critical: "solid-exclamation-circle",
  positive: "solid-check-circle",
} as const;

const iconName = computed(() => variantIcons[props.variant] ?? variantIcons.neutral);
</script>

<style scoped>
.mt-inline-alert {
  display: flex;
  align-items: flex-start;
  gap: var(--scale-size-8);
  font-family: var(--font-family-body);
  font-size: var(--font-size-xs);
  font-weight: var(--font-weight-regular);
  line-height: var(--font-line-height-xs);
  color: var(--color-text-primary-default);
}

/* Matches the line height so the icon stays centered on the first line of text */
.mt-inline-alert__icon {
  display: flex;
  align-items: center;
  flex-shrink: 0;
  height: var(--font-line-height-xs);
  color: var(--mt-inline-alert-icon-color);
}

.mt-inline-alert__content {
  flex: 1;
  min-width: 0;
}

.mt-inline-alert--neutral {
  --mt-inline-alert-icon-color: var(--color-icon-primary-default);
}

.mt-inline-alert--info {
  --mt-inline-alert-icon-color: var(--color-icon-brand-default);
}

.mt-inline-alert--attention {
  --mt-inline-alert-icon-color: var(--color-icon-attention-default);
}

.mt-inline-alert--critical {
  --mt-inline-alert-icon-color: var(--color-icon-critical-default);
}

.mt-inline-alert--positive {
  --mt-inline-alert-icon-color: var(--color-icon-positive-default);
}
</style>
