<template>
  <div
    class="mt-grid"
    :class="{ 'mt-grid--stackable': stackRule }"
    :data-mt-grid="stackRule ? id : undefined"
  >
    <StackRule />
    <div :class="['mt-grid__inner', `mt-grid__inner--align-${align}`]" :style="innerStyle">
      <slot />
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, h, useId } from "vue";
import { layoutGap, type LayoutGap } from "../../utils/spacing";

const props = withDefaults(
  defineProps<{
    /**
     * The columns, as a CSS `grid-template-columns` value, for example
     * `"1fr 1fr"`, `"2fr 1fr"` or `"1fr auto"`.
     */
    gridTemplateColumns?: string;
    /**
     * Below this width the grid shows a single column, and every item takes
     * the whole row. The grid measures its own width, so it works anywhere.
     * Use `"none"` for layouts that must keep their columns, such as a field
     * with a button next to it.
     */
    stackBelow?: string;
    /**
     * The space between rows and columns.
     */
    gap?: LayoutGap;
    /**
     * The space between rows. Overrides `gap` for rows.
     */
    rowGap?: LayoutGap;
    /**
     * The space between columns. Overrides `gap` for columns.
     */
    columnGap?: LayoutGap;
    /**
     * How items line up vertically inside their row. The default `end` lines
     * up the inputs of fields whose labels, hints or heights differ.
     */
    align?: "start" | "center" | "end" | "stretch";
  }>(),
  {
    gridTemplateColumns: "1fr 1fr",
    stackBelow: "480px",
    gap: "l",
    rowGap: undefined,
    columnGap: undefined,
    align: "end",
  },
);

defineSlots<{
  /**
   * The grid items. Wrap an item in `mt-grid-item` to span several columns.
   */
  default?: null;
}>();

const id = useId();

const innerStyle = computed(() => ({
  "--mt-grid-columns": props.gridTemplateColumns,
  "--mt-grid-row-gap": layoutGap(props.rowGap ?? props.gap),
  "--mt-grid-column-gap": layoutGap(props.columnGap ?? props.gap),
}));

// Only plain lengths are accepted, so the value can safely go into a style rule.
const STACK_BELOW = /^\d+(\.\d+)?(px|rem|em)$/;

const stackRule = computed(() => {
  const width = props.stackBelow.trim();
  if (!STACK_BELOW.test(width)) return "";

  // Container queries cannot read custom properties, so the breakpoint is
  // written into a rule scoped to this grid.
  const grid = `.mt-grid[data-mt-grid="${id}"]>.mt-grid__inner`;
  return (
    `@container (width < ${width}){` +
    `${grid}{grid-template-columns:minmax(0,1fr)}` +
    `${grid}>.mt-grid-item{grid-column:1/-1}` +
    `}`
  );
});

const StackRule = () => (stackRule.value ? h("style", { innerHTML: stackRule.value }) : null);
</script>

<style>
.mt-grid--stackable {
  container-type: inline-size;
}

.mt-grid__inner {
  display: grid;
  grid-template-columns: var(--mt-grid-columns);
  row-gap: var(--mt-grid-row-gap);
  column-gap: var(--mt-grid-column-gap);
}

.mt-grid__inner--align-start {
  align-items: start;
}

.mt-grid__inner--align-center {
  align-items: center;
}

.mt-grid__inner--align-end {
  align-items: end;
}

.mt-grid__inner--align-stretch {
  align-items: stretch;
}
</style>
