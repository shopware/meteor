<template>
  <div ref="root" class="mt-chart">
    <slot />
  </div>
</template>

<script setup lang="ts">
import { nextTick, onMounted, useTemplateRef } from "vue";

/**
 * Gives the vue-charts (`vccs`) charts inside it the Meteor look: colors, series palette, fonts,
 * tooltip and legend. The theme only applies inside the component.
 */
defineSlots<{
  /** One or more vue-charts charts, for example a `BarChart` with its parts. */
  default?(): unknown;
}>();

const rootElement = useTemplateRef<HTMLElement>("root");

onMounted(async () => {
  await nextTick();

  const root = rootElement.value;
  // An empty chart is still waiting for its content, for example until the data has loaded
  if (!root || root.childElementCount === 0) return;
  if (root.querySelector('[data-slot="chart"]')) return;

  console.warn(
    "[Meteor] mt-chart: The default slot holds no vue-charts chart. Install the optional " +
      'packages with "npm install vccs motion-v" and put one of their charts inside, see ' +
      "https://meteor.shopware.com/components/chart.",
  );
});
</script>

<style scoped>
.mt-chart {
  --v-charts-grid: var(--color-border-secondary-default);
  --v-charts-axis: var(--color-border-primary-default);
  --v-charts-text: var(--color-text-secondary-default);
  --v-charts-cursor: var(--color-border-primary-default);
  --v-charts-muted: var(--color-background-tertiary-default);
  --v-charts-background: var(--color-elevation-surface-raised);
  --v-charts-inactive: var(--color-icon-primary-disabled);
  --v-charts-focus: var(--color-border-brand-default);
  --v-charts-label-foreground: var(--color-static-white);
  --v-charts-tooltip-background: var(--color-elevation-surface-default);
  --v-charts-tooltip-border: var(--color-border-secondary-default);
  --v-charts-tooltip-foreground: var(--color-text-primary-default);
  --v-charts-status-up: var(--color-icon-positive-default);
  --v-charts-status-degraded: var(--color-icon-attention-default);
  --v-charts-status-down: var(--color-icon-critical-default);
  --v-charts-status-maintenance: var(--color-icon-brand-default);

  /* stylelint-disable meteor/no-primitive-token -- No semantic tokens exist for data series */
  --v-charts-series-1: var(--mt-chart-series-1, var(--color-brand-600));
  --v-charts-series-2: var(--mt-chart-series-2, var(--color-pink-600));
  --v-charts-series-3: var(--mt-chart-series-3, var(--color-yellow-600));
  --v-charts-series-4: var(--mt-chart-series-4, var(--color-cyan-600));
  --v-charts-series-5: var(--mt-chart-series-5, var(--color-pumpkin-600));
  --v-charts-series-6: var(--mt-chart-series-6, var(--color-blue-600));
  --v-charts-series-7: var(--mt-chart-series-7, var(--color-emerald-600));
  --v-charts-series-8: var(--mt-chart-series-8, var(--color-purple-600));
  /* stylelint-enable meteor/no-primitive-token */

  color: var(--color-text-primary-default);
  font-family: var(--font-family-body);
  font-size: var(--font-size-2xs);
  line-height: var(--font-line-height-2xs);
}

/* The band behind a hovered bar is a fill, the line through a hovered point a stroke */
.mt-chart :deep(.v-charts-tooltip-cursor) {
  fill-opacity: 0.4;
}

.mt-chart :deep(.v-charts-tooltip-content) {
  border-radius: var(--border-radius-m);
  box-shadow: 0 6px 24px -8px var(--color-elevation-shadow-default);
}

.mt-chart :deep(.v-charts-tooltip-label) {
  padding-bottom: var(--scale-size-4);
  font-weight: var(--font-weight-semibold);
}

.mt-chart :deep(.v-charts-tooltip-item-name) {
  color: var(--color-text-secondary-default);
}

.mt-chart :deep(.v-charts-tooltip-item-value) {
  font-weight: var(--font-weight-medium);
  font-variant-numeric: tabular-nums;
}
</style>
