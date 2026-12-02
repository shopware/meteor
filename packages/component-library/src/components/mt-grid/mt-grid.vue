<template>
  <component :is="tag" :class="[...classes, 'mt-grid']" :style="style" v-bind="attrs">
    <ResponsiveStyles />
    <slot />
  </component>
</template>

<script setup lang="ts">
import { useLayoutBox, spacingPair, spacingProperty } from "../../composables/useLayoutBox";
import type { LayoutBoxProps } from "../../composables/useLayoutBox";
import { splitAlignmentPair } from "../../utils/layout-box";
import type {
  MaybeResponsive,
  MaybeTwoValuesShorthandProperty,
  SpacingKeyword,
} from "../../utils/layout-box";

type ContentPosition = "center" | "start" | "end";
type OverflowPosition = `unsafe ${ContentPosition}` | `safe ${ContentPosition}`;
type BaselinePosition = "baseline" | "first baseline" | "last baseline";
type ContentDistribution = "space-between" | "space-around" | "space-evenly" | "stretch";

type AlignItemsKeyword =
  | "normal"
  | "stretch"
  | BaselinePosition
  | OverflowPosition
  | ContentPosition;
type JustifyItemsKeyword = AlignItemsKeyword;
type AlignContentKeyword =
  | "normal"
  | BaselinePosition
  | ContentDistribution
  | OverflowPosition
  | ContentPosition;
type JustifyContentKeyword = "normal" | ContentDistribution | OverflowPosition | ContentPosition;

export interface MtGridProps extends LayoutBoxProps {
  /**
   * The column tracks, as a CSS `grid-template-columns` value such as
   * `"1fr auto"` or `"repeat(12, 1fr)"`. Accepts a responsive value, for
   * example `"@container (inline-size > 400px) 1fr 1fr, 1fr"`.
   */
  gridTemplateColumns?: string;
  /**
   * The row tracks, as a CSS `grid-template-rows` value. Accepts a responsive
   * value.
   */
  gridTemplateRows?: string;
  /**
   * The space between rows and columns. One value applies to both; two values
   * (for example `"large-100 large-500"`) set the inline (column) gap and the
   * block (row) gap. Accepts a responsive value.
   */
  gap?: MaybeResponsive<MaybeTwoValuesShorthandProperty<SpacingKeyword>>;
  /**
   * The space between rows. Overrides the row value of `gap`.
   */
  rowGap?: MaybeResponsive<"" | SpacingKeyword>;
  /**
   * The space between columns. Overrides the column value of `gap`.
   */
  columnGap?: MaybeResponsive<"" | SpacingKeyword>;
  /**
   * Aligns the items inside their cells along the block axis (vertically).
   * Overrides the block value of `placeItems`.
   */
  alignItems?: "" | AlignItemsKeyword;
  /**
   * Aligns the items inside their cells along the inline axis
   * (horizontally). Overrides the inline value of `placeItems`.
   */
  justifyItems?: "" | JustifyItemsKeyword;
  /**
   * Shorthand for `alignItems` and `justifyItems`, in that order. One value
   * applies to both.
   */
  placeItems?: AlignItemsKeyword | `${AlignItemsKeyword} ${JustifyItemsKeyword}`;
  /**
   * Aligns the whole grid inside the element along the block axis.
   * Overrides the block value of `placeContent`.
   */
  alignContent?: "" | AlignContentKeyword;
  /**
   * Aligns the whole grid inside the element along the inline axis.
   * Overrides the inline value of `placeContent`.
   */
  justifyContent?: "" | JustifyContentKeyword;
  /**
   * Shorthand for `alignContent` and `justifyContent`, in that order. One
   * value applies to both.
   */
  placeContent?: AlignContentKeyword | `${AlignContentKeyword} ${JustifyContentKeyword}`;
}

const props = withDefaults(defineProps<MtGridProps>(), {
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
  gridTemplateColumns: "none",
  gridTemplateRows: "none",
  gap: "none",
  rowGap: "",
  columnGap: "",
  alignItems: "",
  justifyItems: "",
  placeItems: "normal normal",
  alignContent: "",
  justifyContent: "",
  placeContent: "normal normal",
});

defineSlots<{
  /**
   * The grid items. Wrap an item in `mt-grid-item` to span several columns
   * or rows.
   */
  default?: null;
}>();

function alignment(pair: string, block: string, inline: string) {
  const [blockFromPair, inlineFromPair] = splitAlignmentPair(pair) ?? ["normal", "normal"];
  return [block || blockFromPair, inline || inlineFromPair];
}

const { tag, classes, style, attrs, ResponsiveStyles } = useLayoutBox(props, {
  defaultDisplay: "grid",
  responsive: () => [
    {
      value: props.gridTemplateColumns,
      initial: "none",
      convert: (value) => ({ "--mt-grid-columns": value.trim() }),
    },
    {
      value: props.gridTemplateRows,
      initial: "none",
      convert: (value) => ({ "--mt-grid-rows": value.trim() }),
    },
    // A two-value gap is "inline block", the reverse of CSS `gap`.
    {
      value: props.gap,
      initial: "none",
      convert: spacingPair("--mt-grid-gap-column", "--mt-grid-gap-row"),
    },
    { value: props.rowGap, convert: spacingProperty("--mt-grid-row-gap") },
    { value: props.columnGap, convert: spacingProperty("--mt-grid-column-gap") },
  ],
  style: () => {
    const [alignItems, justifyItems] = alignment(
      props.placeItems,
      props.alignItems,
      props.justifyItems,
    );
    const [alignContent, justifyContent] = alignment(
      props.placeContent,
      props.alignContent,
      props.justifyContent,
    );

    const result: Record<string, string> = {};
    if (alignItems !== "normal") result["align-items"] = alignItems;
    if (justifyItems !== "normal") result["justify-items"] = justifyItems;
    if (alignContent !== "normal") result["align-content"] = alignContent;
    if (justifyContent !== "normal") result["justify-content"] = justifyContent;
    return result;
  },
});
</script>

<style src="../../composables/useLayoutBox.css"></style>

<style>
.mt-grid {
  --mt-grid-columns: initial;
  --mt-grid-rows: initial;
  --mt-grid-gap-row: initial;
  --mt-grid-gap-column: initial;
  --mt-grid-row-gap: initial;
  --mt-grid-column-gap: initial;

  display: var(--mt-box-display, grid);
  grid-template-columns: var(--mt-grid-columns, none);
  grid-template-rows: var(--mt-grid-rows, none);
  row-gap: var(--mt-grid-row-gap, var(--mt-grid-gap-row, 0));
  column-gap: var(--mt-grid-column-gap, var(--mt-grid-gap-column, 0));
}
</style>
