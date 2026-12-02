<template>
  <component :is="tag" :class="[...classes, 'mt-grid-item']" :style="style" v-bind="attrs">
    <ResponsiveStyles />
    <slot />
  </component>
</template>

<script setup lang="ts">
import { useLayoutBox } from "../../composables/useLayoutBox";
import type { LayoutBoxProps } from "../../composables/useLayoutBox";

export interface MtGridItemProps extends LayoutBoxProps {
  /**
   * How many columns the item spans, for example `"span 2"`.
   */
  gridColumn?: "auto" | `span ${number}`;
  /**
   * How many rows the item spans, for example `"span 2"`.
   */
  gridRow?: "auto" | `span ${number}`;
}

const props = withDefaults(defineProps<MtGridItemProps>(), {
  accessibilityLabel: undefined,
  accessibilityRole: "generic",
  accessibilityVisibility: "visible",
  background: "transparent",
  blockSize: "auto",
  border: "none",
  borderColor: "",
  borderRadius: "none",
  borderStyle: "",
  borderWidth: "",
  display: "auto",
  inlineSize: "auto",
  maxBlockSize: "none",
  maxInlineSize: "none",
  minBlockSize: "0",
  minInlineSize: "0",
  overflow: "visible",
  padding: "none",
  paddingBlock: "",
  paddingBlockEnd: "",
  paddingBlockStart: "",
  paddingInline: "",
  paddingInlineEnd: "",
  paddingInlineStart: "",
  gridColumn: "auto",
  gridRow: "auto",
});

defineSlots<{
  /**
   * The content of the grid cell.
   */
  default?: null;
}>();

const { tag, classes, style, attrs, ResponsiveStyles } = useLayoutBox(props, {
  defaultDisplay: "block",
  style: () => {
    const result: Record<string, string> = {};
    if (props.gridColumn && props.gridColumn !== "auto") result["grid-column"] = props.gridColumn;
    if (props.gridRow && props.gridRow !== "auto") result["grid-row"] = props.gridRow;
    return result;
  },
});
</script>

<style src="../../composables/useLayoutBox.css"></style>

<style>
.mt-grid-item {
  display: var(--mt-box-display, block);
}
</style>
