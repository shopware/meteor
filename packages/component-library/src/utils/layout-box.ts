/**
 * Shared types and helpers for layout components (`mt-grid`, `mt-grid-item`):
 * keyword based spacing, flow-relative shorthands and responsive `@container`
 * values.
 */

export type SizeKeyword =
  | "small-500"
  | "small-400"
  | "small-300"
  | "small-200"
  | "small-100"
  | "small"
  | "base"
  | "large"
  | "large-100"
  | "large-200"
  | "large-300"
  | "large-400"
  | "large-500";

export type SpacingKeyword = SizeKeyword | "none";
export type PaddingKeyword = SizeKeyword | "none";

export type ColorKeyword = "subdued" | "base" | "strong";
export type BackgroundColorKeyword = "transparent" | ColorKeyword;

export type BorderSizeKeyword = SizeKeyword | "none";
export type BorderStyleKeyword = "none" | "solid" | "dashed" | "dotted" | "auto";
export type BorderShorthand =
  | BorderSizeKeyword
  | `${BorderSizeKeyword} ${ColorKeyword}`
  | `${BorderSizeKeyword} ${ColorKeyword} ${BorderStyleKeyword}`;
export type BoxBorderRadii =
  | "small"
  | "small-200"
  | "small-100"
  | "base"
  | "large"
  | "large-100"
  | "large-200"
  | "none";
export type BoxBorderStyles = "auto" | "none" | "solid" | "dashed";
export type BoxBorderWidths = "small" | "small-100" | "base" | "large" | "large-100" | "none";

export type SizeUnits = `${number}px` | `${number}%` | `0`;
export type SizeUnitsOrAuto = SizeUnits | "auto";
export type SizeUnitsOrNone = SizeUnits | "none";

/**
 * One to four values. Only the first is checked by TypeScript: spelling out
 * the combinations of 14 keywords makes Vue's prop default types exceed
 * TypeScript's union size limit. A value with an unknown keyword is ignored
 * at runtime.
 */
export type MaybeAllValuesShorthandProperty<T extends string> = T | `${T} ${string}`;
export type MaybeTwoValuesShorthandProperty<T extends string> = T | `${T} ${T}`;

/**
 * A plain value, or a container query such as
 * `@container (inline-size > 500px) 1fr 1fr, 1fr`. The query is evaluated
 * against the nearest `mt-query-container` ancestor.
 */
export type MaybeResponsive<T extends string> = T | `@container${string}`;

export type AccessibilityRole =
  | "main"
  | "header"
  | "footer"
  | "section"
  | "region"
  | "aside"
  | "navigation"
  | "ordered-list"
  | "list-item"
  | "list-item-separator"
  | "unordered-list"
  | "separator"
  | "status"
  | "alert"
  | "generic"
  | "presentation"
  | "none";

export type AccessibilityVisibility = "visible" | "hidden" | "exclusive";

/* ------------------------------------------------------------------------- */
/* Keyword → token mapping                                                    */
/* ------------------------------------------------------------------------- */

const SPACING: Record<SpacingKeyword, string> = {
  none: "0",
  "small-500": "var(--scale-size-2)",
  "small-400": "var(--scale-size-4)",
  "small-300": "var(--scale-size-6)",
  "small-200": "var(--scale-size-8)",
  "small-100": "var(--scale-size-10)",
  small: "var(--scale-size-12)",
  base: "var(--scale-size-16)",
  large: "var(--scale-size-20)",
  "large-100": "var(--scale-size-24)",
  "large-200": "var(--scale-size-32)",
  "large-300": "var(--scale-size-40)",
  "large-400": "var(--scale-size-48)",
  "large-500": "var(--scale-size-64)",
};

const BORDER_WIDTH: Record<BorderSizeKeyword, string> = {
  none: "0",
  "small-500": "var(--scale-size-1)",
  "small-400": "var(--scale-size-1)",
  "small-300": "var(--scale-size-1)",
  "small-200": "var(--scale-size-1)",
  "small-100": "var(--scale-size-1)",
  small: "var(--scale-size-1)",
  base: "var(--scale-size-1)",
  large: "var(--scale-size-2)",
  "large-100": "var(--scale-size-4)",
  "large-200": "var(--scale-size-4)",
  "large-300": "var(--scale-size-4)",
  "large-400": "var(--scale-size-4)",
  "large-500": "var(--scale-size-4)",
};

const BORDER_RADIUS: Record<BoxBorderRadii, string> = {
  none: "var(--border-radius-none)",
  "small-200": "var(--border-radius-2xs)",
  "small-100": "var(--border-radius-xs)",
  small: "var(--border-radius-s)",
  base: "var(--border-radius-m)",
  large: "var(--border-radius-l)",
  "large-100": "var(--border-radius-xl)",
  "large-200": "var(--border-radius-2xl)",
};

const BACKGROUND: Record<BackgroundColorKeyword, string> = {
  transparent: "transparent",
  subdued: "var(--color-background-secondary-default)",
  base: "var(--color-background-primary-default)",
  strong: "var(--color-background-tertiary-default)",
};

const BORDER_COLOR: Record<ColorKeyword, string> = {
  subdued: "var(--color-border-secondary-default)",
  base: "var(--color-border-primary-default)",
  strong: "var(--color-icon-secondary-default)",
};

const BORDER_STYLE: Record<BorderStyleKeyword, string> = {
  none: "none",
  solid: "solid",
  dashed: "dashed",
  dotted: "dotted",
  auto: "solid",
};

function lookup<T extends string>(table: Record<T, string>, key: string): string | undefined {
  return Object.prototype.hasOwnProperty.call(table, key) ? table[key as T] : undefined;
}

export const toSpacing = (keyword: string) => lookup(SPACING, keyword);
export const toBorderWidth = (keyword: string) => lookup(BORDER_WIDTH, keyword);
export const toBorderRadius = (keyword: string) => lookup(BORDER_RADIUS, keyword);
export const toBackground = (keyword: string) => lookup(BACKGROUND, keyword);
export const toBorderColor = (keyword: string) => lookup(BORDER_COLOR, keyword);
export const toBorderStyle = (keyword: string) => lookup(BORDER_STYLE, keyword);

/* ------------------------------------------------------------------------- */
/* Shorthand expansion                                                        */
/* ------------------------------------------------------------------------- */

export function splitWords(value: string): string[] {
  return value.trim().split(/\s+/).filter(Boolean);
}

/**
 * Expands a 1–4 value shorthand the same way CSS does, in flow-relative order:
 * block-start, inline-end, block-end, inline-start.
 */
export function expandFour<T>(values: T[]): [T, T, T, T] | undefined {
  const [a, b = a, c = a, d = b] = values;
  if (a === undefined) return undefined;
  return [a, b, c, d];
}

/** Expands a 1–2 value shorthand into [start, end]. */
export function expandTwo<T>(values: T[]): [T, T] | undefined {
  const [a, b = a] = values;
  if (a === undefined) return undefined;
  return [a, b];
}

/**
 * Splits an alignment shorthand such as `"safe center start"` into its two
 * halves, keeping multi-word keywords (`safe center`, `first baseline`)
 * together.
 */
export function splitAlignmentPair(value: string): [string, string] | undefined {
  const words = splitWords(value);
  const parts: string[] = [];
  for (let i = 0; i < words.length; i++) {
    const word = words[i];
    if (["safe", "unsafe", "first", "last"].includes(word) && i + 1 < words.length) {
      parts.push(`${word} ${words[++i]}`);
    } else {
      parts.push(word);
    }
  }
  return expandTwo(parts);
}

/* ------------------------------------------------------------------------- */
/* Responsive values                                                          */
/* ------------------------------------------------------------------------- */

export interface ResponsiveValue {
  /** Optional container name, from `@container name (...)`. */
  containerName?: string;
  /** Conditions in the order written; the first matching one wins. */
  branches: { condition: string; value: string }[];
  /** Value used when no condition matches. */
  fallback?: string;
}

const UNSAFE_CSS = /[{};]|<\/|<!/;

function splitTopLevel(input: string): string[] {
  const parts: string[] = [];
  let depth = 0;
  let current = "";
  for (const char of input) {
    if (char === "(") depth++;
    if (char === ")") depth = Math.max(0, depth - 1);
    if (char === "," && depth === 0) {
      parts.push(current.trim());
      current = "";
      continue;
    }
    current += char;
  }
  parts.push(current.trim());
  return parts;
}

/**
 * Reads a container query condition (`(a)`, `not (a)`, `(a) and (b)`) from
 * the start of `input`. Returns the condition and the remaining text.
 */
function readCondition(input: string): { condition: string; rest: string } | undefined {
  let rest = input.trimStart();
  let condition = "";

  for (;;) {
    const keyword = /^(not|and|or)\s+/.exec(rest);
    if (keyword) {
      condition += `${keyword[1]} `;
      rest = rest.slice(keyword[0].length);
    }
    if (!rest.startsWith("(")) return undefined;

    let depth = 0;
    let end = 0;
    for (; end < rest.length; end++) {
      if (rest[end] === "(") depth++;
      if (rest[end] === ")") depth--;
      if (depth === 0) break;
    }
    if (depth !== 0) return undefined;

    condition += rest.slice(0, end + 1);
    rest = rest.slice(end + 1).trimStart();

    if (!/^(and|or)\s+/.test(rest)) return { condition, rest };
    condition += " ";
  }
}

function startsWithCondition(segment: string): boolean {
  return /^(not\s+)?\(/.test(segment);
}

/**
 * Parses a responsive value such as
 * `@container (inline-size > 500px) 1fr 1fr, 1fr` or
 * `@container main (inline-size > 800px) large, (inline-size > 400px) base, none`.
 * Returns `undefined` for plain (non-responsive) values and for values that
 * cannot be parsed safely.
 */
export function parseResponsive(input: string): ResponsiveValue | undefined {
  const trimmed = input.trim();
  if (!trimmed.startsWith("@container")) return undefined;
  if (UNSAFE_CSS.test(trimmed)) return undefined;

  const segments = splitTopLevel(trimmed.slice("@container".length));
  const result: ResponsiveValue = { branches: [] };

  for (let index = 0; index < segments.length; index++) {
    let segment = segments[index];

    if (index === 0) {
      const name = /^([a-zA-Z_-][\w-]*)\s+(?=\(|not\s)/.exec(segment);
      if (name && !["not", "and", "or"].includes(name[1])) {
        result.containerName = name[1];
        segment = segment.slice(name[0].length);
      }
    }

    const isLast = index === segments.length - 1;
    if (isLast && index > 0 && !startsWithCondition(segment)) {
      result.fallback = segment;
      break;
    }

    const parsed = readCondition(segment);
    if (!parsed || !parsed.rest) return undefined;
    result.branches.push({ condition: parsed.condition, value: parsed.rest });
  }

  return result.branches.length > 0 ? result : undefined;
}

/** Turns a map of CSS properties into a declaration block body. */
function declarations(properties: Record<string, string>): string {
  return Object.entries(properties)
    .map(([name, value]) => `${name}:${value}`)
    .join(";");
}

/**
 * A prop whose value may be responsive. `convert` turns a single plain value
 * into the CSS custom properties it sets; it returns `undefined` for values
 * that should not set anything.
 */
export interface ResponsiveDeclaration {
  value: string | undefined;
  /** The default value; it sets nothing, so the stylesheet default applies. */
  initial?: string;
  convert: (value: string) => Record<string, string> | undefined;
}

/**
 * Splits responsive declarations into inline styles (plain values) and a CSS
 * string with `@container` rules (responsive values) scoped to `selector`.
 */
export function resolveResponsive(
  declarationsList: ResponsiveDeclaration[],
  selector: string,
): { style: Record<string, string>; css: string } {
  const style: Record<string, string> = {};
  const rules: string[] = [];

  for (const { value, initial, convert } of declarationsList) {
    if (!value || value.trim() === initial) continue;

    const responsive = parseResponsive(value);
    if (!responsive) {
      // A value that looks responsive but cannot be parsed is ignored rather
      // than passed through as broken CSS.
      if (value.trim().startsWith("@container")) continue;
      Object.assign(style, convert(value));
      continue;
    }

    const fallback = responsive.fallback ? convert(responsive.fallback) : undefined;
    if (fallback) rules.push(`${selector}{${declarations(fallback)}}`);

    // Later rules win, so emit the branches in reverse to let the first
    // written condition take priority when several match.
    const prefix = responsive.containerName ? `${responsive.containerName} ` : "";
    for (const branch of [...responsive.branches].reverse()) {
      const converted = convert(branch.value);
      if (!converted) continue;
      rules.push(
        `@container ${prefix}${branch.condition}{${selector}{${declarations(converted)}}}`,
      );
    }
  }

  return { style, css: rules.join("") };
}
