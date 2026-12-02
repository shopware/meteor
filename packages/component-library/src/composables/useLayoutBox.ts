import { computed, h, useId } from "vue";
import {
  type AccessibilityRole,
  type AccessibilityVisibility,
  type BackgroundColorKeyword,
  type BorderShorthand,
  type BoxBorderRadii,
  type BoxBorderStyles,
  type BoxBorderWidths,
  type ColorKeyword,
  type MaybeAllValuesShorthandProperty,
  type MaybeResponsive,
  type MaybeTwoValuesShorthandProperty,
  type PaddingKeyword,
  type ResponsiveDeclaration,
  type SizeUnits,
  type SizeUnitsOrAuto,
  type SizeUnitsOrNone,
  expandFour,
  expandTwo,
  resolveResponsive,
  splitWords,
  toBackground,
  toBorderColor,
  toBorderRadius,
  toBorderStyle,
  toBorderWidth,
  toSpacing,
} from "../utils/layout-box";

/**
 * Box props shared by layout components: padding, background, border, size
 * and accessibility.
 */
export interface LayoutBoxProps {
  /**
   * A label that describes the purpose or contents of the element. Announced
   * by assistive technologies when the visible content does not convey it.
   */
  accessibilityLabel?: string;
  /**
   * The semantic meaning of the element for assistive technologies. Roles
   * such as `section`, `navigation` or `unordered-list` render the matching
   * HTML element.
   */
  accessibilityRole?: AccessibilityRole;
  /**
   * `hidden` keeps the element visible but hides it from screen readers.
   * `exclusive` hides it visually but keeps it available to screen readers.
   */
  accessibilityVisibility?: AccessibilityVisibility;
  /**
   * The background color.
   */
  background?: BackgroundColorKeyword;
  /**
   * The size in the block direction (the height in horizontal writing modes).
   */
  blockSize?: SizeUnitsOrAuto;
  /**
   * Shorthand for the border width, color and style, for example
   * `"base"`, `"base subdued"` or `"base strong dashed"`.
   */
  border?: BorderShorthand;
  /**
   * The border color. Overrides the color set by `border`.
   */
  borderColor?: "" | ColorKeyword;
  /**
   * The corner radius. Takes 1–4 values for the start-start, start-end,
   * end-end and end-start corners.
   */
  borderRadius?: MaybeAllValuesShorthandProperty<BoxBorderRadii>;
  /**
   * The border style. Overrides the style set by `border`. Takes 1–4 values.
   */
  borderStyle?: "" | MaybeAllValuesShorthandProperty<BoxBorderStyles>;
  /**
   * The border width. Overrides the width set by `border`. Takes 1–4 values.
   */
  borderWidth?: "" | MaybeAllValuesShorthandProperty<BoxBorderWidths>;
  /**
   * `none` removes the element from the layout and from the accessibility
   * tree. Accepts a responsive value.
   */
  display?: MaybeResponsive<"auto" | "none">;
  /**
   * The size in the inline direction (the width in horizontal writing modes).
   */
  inlineSize?: SizeUnitsOrAuto;
  /**
   * The maximum size in the block direction.
   */
  maxBlockSize?: SizeUnitsOrNone;
  /**
   * The maximum size in the inline direction.
   */
  maxInlineSize?: SizeUnitsOrNone;
  /**
   * The minimum size in the block direction.
   */
  minBlockSize?: SizeUnits;
  /**
   * The minimum size in the inline direction.
   */
  minInlineSize?: SizeUnits;
  /**
   * `hidden` clips content that does not fit and prevents scrolling.
   */
  overflow?: "visible" | "hidden";
  /**
   * The padding on all sides. Takes 1–4 values in flow-relative order:
   * block-start, inline-end, block-end, inline-start. Accepts a responsive
   * value.
   */
  padding?: MaybeResponsive<MaybeAllValuesShorthandProperty<PaddingKeyword>>;
  /**
   * The padding in the block direction. Takes 1–2 values (start, end) and
   * overrides the block values of `padding`.
   */
  paddingBlock?: MaybeResponsive<"" | MaybeTwoValuesShorthandProperty<PaddingKeyword>>;
  /**
   * The padding at the block end. Overrides `paddingBlock`.
   */
  paddingBlockEnd?: MaybeResponsive<"" | PaddingKeyword>;
  /**
   * The padding at the block start. Overrides `paddingBlock`.
   */
  paddingBlockStart?: MaybeResponsive<"" | PaddingKeyword>;
  /**
   * The padding in the inline direction. Takes 1–2 values (start, end) and
   * overrides the inline values of `padding`.
   */
  paddingInline?: MaybeResponsive<"" | MaybeTwoValuesShorthandProperty<PaddingKeyword>>;
  /**
   * The padding at the inline end. Overrides `paddingInline`.
   */
  paddingInlineEnd?: MaybeResponsive<"" | PaddingKeyword>;
  /**
   * The padding at the inline start. Overrides `paddingInline`.
   */
  paddingInlineStart?: MaybeResponsive<"" | PaddingKeyword>;
}

const ROLE_ELEMENTS: Record<AccessibilityRole, { tag: string; role?: string }> = {
  main: { tag: "main" },
  header: { tag: "header" },
  footer: { tag: "footer" },
  section: { tag: "section" },
  region: { tag: "div", role: "region" },
  aside: { tag: "aside" },
  navigation: { tag: "nav" },
  "ordered-list": { tag: "ol" },
  "unordered-list": { tag: "ul" },
  "list-item": { tag: "li" },
  "list-item-separator": { tag: "li", role: "separator" },
  separator: { tag: "div", role: "separator" },
  status: { tag: "div", role: "status" },
  alert: { tag: "div", role: "alert" },
  generic: { tag: "div" },
  presentation: { tag: "div", role: "presentation" },
  none: { tag: "div", role: "none" },
};

const SIDES = ["block-start", "inline-end", "block-end", "inline-start"] as const;
const CORNERS = ["start-start", "start-end", "end-end", "end-start"] as const;

/** Maps every word of `value` with `map`; `undefined` if any word is unknown. */
export function mapWords(value: string, map: (word: string) => string | undefined) {
  const mapped = splitWords(value).map(map);
  return mapped.some((word) => word === undefined) ? undefined : (mapped as string[]);
}

/** Converts a single spacing keyword into one custom property. */
export function spacingProperty(name: string) {
  return (value: string) => {
    const spacing = toSpacing(value.trim());
    return spacing === undefined ? undefined : { [name]: spacing };
  };
}

/** Converts a 1–2 keyword spacing value into a start and end custom property. */
export function spacingPair(start: string, end: string) {
  return (value: string) => {
    const pair = expandTwo(mapWords(value, toSpacing) ?? []);
    return pair && { [start]: pair[0], [end]: pair[1] };
  };
}

function paddingDeclarations(props: LayoutBoxProps): ResponsiveDeclaration[] {
  return [
    {
      value: props.padding,
      initial: "none",
      convert: (value) => {
        const sides = expandFour(mapWords(value, toSpacing) ?? []);
        return (
          sides && {
            "--mt-box-p-bs": sides[0],
            "--mt-box-p-ie": sides[1],
            "--mt-box-p-be": sides[2],
            "--mt-box-p-is": sides[3],
          }
        );
      },
    },
    { value: props.paddingBlock, convert: spacingPair("--mt-box-pb-start", "--mt-box-pb-end") },
    { value: props.paddingInline, convert: spacingPair("--mt-box-pi-start", "--mt-box-pi-end") },
    { value: props.paddingBlockStart, convert: spacingProperty("--mt-box-pbs") },
    { value: props.paddingBlockEnd, convert: spacingProperty("--mt-box-pbe") },
    { value: props.paddingInlineStart, convert: spacingProperty("--mt-box-pis") },
    { value: props.paddingInlineEnd, convert: spacingProperty("--mt-box-pie") },
  ];
}

function borderStyles(props: LayoutBoxProps): Record<string, string> {
  const [shorthandWidth, shorthandColor, shorthandStyle] = splitWords(props.border ?? "none");

  const widths = expandFour(
    mapWords(props.borderWidth || shorthandWidth || "none", toBorderWidth) ?? [],
  );
  if (!widths || widths.every((width) => width === "0")) return {};

  const styles = expandFour(
    mapWords(props.borderStyle || shorthandStyle || "solid", toBorderStyle) ?? [],
  );
  const color = toBorderColor(props.borderColor || shorthandColor || "base");
  if (!styles || !color) return {};

  const result: Record<string, string> = {};
  SIDES.forEach((side, index) => {
    result[`border-${side}-width`] = widths[index];
    result[`border-${side}-style`] = styles[index];
    result[`border-${side}-color`] = color;
  });
  return result;
}

function radiusStyles(value: string | undefined): Record<string, string> {
  if (!value || value === "none") return {};
  const corners = expandFour(mapWords(value, toBorderRadius) ?? []);
  if (!corners) return {};

  const result: Record<string, string> = {};
  CORNERS.forEach((corner, index) => {
    result[`border-${corner}-radius`] = corners[index];
  });
  return result;
}

function sizeStyles(props: LayoutBoxProps): Record<string, string> {
  const sizes: [string, string | undefined, string][] = [
    ["inline-size", props.inlineSize, "auto"],
    ["block-size", props.blockSize, "auto"],
    ["min-inline-size", props.minInlineSize, "0"],
    ["min-block-size", props.minBlockSize, "0"],
    ["max-inline-size", props.maxInlineSize, "none"],
    ["max-block-size", props.maxBlockSize, "none"],
  ];

  const result: Record<string, string> = {};
  for (const [property, value, initial] of sizes) {
    if (value && value !== initial) result[property] = value;
  }
  return result;
}

export interface UseLayoutBoxOptions {
  /** The CSS `display` value used when the `display` prop is `auto`. */
  defaultDisplay: string;
  /** Component specific responsive declarations, such as `gap`. */
  responsive?: () => ResponsiveDeclaration[];
  /** Component specific plain inline styles, such as `grid-column`. */
  style?: () => Record<string, string>;
}

/**
 * Turns the shared box props into the element tag, attributes, inline styles
 * and the scoped `@container` CSS a layout component renders.
 */
export function useLayoutBox(props: LayoutBoxProps, options: UseLayoutBoxOptions) {
  const id = useId();
  const selector = `.mt-layout-box[data-mt-layout="${id}"]`;

  const element = computed(() => ROLE_ELEMENTS[props.accessibilityRole ?? "generic"]);
  const tag = computed(() => element.value?.tag ?? "div");

  const responsive = computed(() =>
    resolveResponsive(
      [
        {
          value: props.display,
          initial: "auto",
          convert: (value) => {
            const display = value.trim();
            if (display === "none") return { "--mt-box-display": "none" };
            if (display === "auto") return { "--mt-box-display": options.defaultDisplay };
            return undefined;
          },
        },
        ...paddingDeclarations(props),
        ...(options.responsive?.() ?? []),
      ],
      selector,
    ),
  );

  const css = computed(() => responsive.value.css);

  const style = computed<Record<string, string>>(() => {
    const background = props.background ? toBackground(props.background) : undefined;

    return {
      ...responsive.value.style,
      ...(background && background !== "transparent" ? { background } : {}),
      ...borderStyles(props),
      ...radiusStyles(props.borderRadius),
      ...sizeStyles(props),
      ...(props.overflow === "hidden" ? { overflow: "hidden" } : {}),
      ...(options.style?.() ?? {}),
    };
  });

  const classes = computed(() => [
    "mt-layout-box",
    { "mt-layout-box--visually-hidden": props.accessibilityVisibility === "exclusive" },
  ]);

  const attrs = computed(() => ({
    role: element.value?.role,
    "aria-label": props.accessibilityLabel || undefined,
    "aria-hidden": props.accessibilityVisibility === "hidden" ? "true" : undefined,
    "data-mt-layout": css.value ? id : undefined,
  }));

  /** Renders the scoped `@container` rules, if any, as a `<style>` element. */
  const ResponsiveStyles = () => (css.value ? h("style", { innerHTML: css.value }) : null);

  return { tag, classes, style, attrs, css, ResponsiveStyles };
}
