/**
 * The gap sizes layout components (`mt-grid`, `mt-stack`) accept. A small,
 * fixed set keeps spacing consistent across the application.
 */
export type LayoutGap = "none" | "xs" | "s" | "m" | "l";

const LAYOUT_GAP: Record<LayoutGap, string> = {
  none: "0",
  xs: "var(--scale-size-8)",
  s: "var(--scale-size-16)",
  m: "var(--scale-size-24)",
  l: "var(--scale-size-32)",
};

/** Turns a gap size into the CSS value it stands for. */
export function layoutGap(gap: LayoutGap): string {
  return LAYOUT_GAP[gap] ?? LAYOUT_GAP.l;
}
