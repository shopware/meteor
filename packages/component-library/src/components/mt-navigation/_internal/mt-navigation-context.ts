import { inject, type Component, type ComputedRef, type InjectionKey } from "vue";

/**
 * Component rendering the navigation links, e.g. `router-link`. Receives the target as `to`.
 */
export type NavigationLinkComponent = string | Component;

/**
 * Route location handed to the link component, e.g. a Vue Router `RouteLocationRaw`.
 */
export type NavigationLinkTarget = string | object;

/**
 * Tells whether an item is the current page, for pages that `mt-navigation` can't find on its own.
 */
export type NavigationActiveMatcher = (item: NavigationItem) => boolean;

/**
 * Direction the top-level items run in. Horizontal items open their nested items in a floating
 * panel.
 */
export type NavigationOrientation = "vertical" | "horizontal";

interface NavigationItemBase {
  /** Stable identifier of the item. Siblings need distinct ids; without one, the label is used. */
  id?: string;
  /** Translated label of the item. */
  label: string;
  /**
   * Icon name of the meteor icon kit, e.g. `products`. Shown on top-level items only, in the regular
   * style and in the solid style while the item is active.
   */
  icon?: string;
  /**
   * Marks the item as the current page, in place of the item `mt-navigation` finds from the current
   * route. Its ancestors open and highlight accordingly.
   */
  active?: boolean;
}

/**
 * An item linking to a page, or an item with only a label.
 */
interface NavigationLinkItem extends NavigationItemBase {
  /** Route location handed to the link component as `to`. */
  to?: NavigationLinkTarget;
  /** External URL, rendered as a plain anchor when no `to` is set. */
  href?: string;
  /** Anchor target for `href`. */
  target?: string;
  children?: never;
}

/**
 * An item holding nested items, which it opens and closes. It isn't a link itself.
 */
interface NavigationGroupItem extends NavigationItemBase {
  /** Nested items. */
  children: NavigationItem[];
  to?: never;
  href?: never;
  target?: never;
}

/**
 * One item of the navigation: either a link or a group of nested items, never both. Items nest up
 * to three levels deep in total.
 */
export type NavigationItem = NavigationLinkItem | NavigationGroupItem;

/**
 * A group of items below an optional header.
 */
export interface NavigationSection {
  header?: string;
  items: NavigationItem[];
}

/**
 * The navigation supports at most this many levels; deeper items are leaf items only.
 */
export const MAX_NESTING_LEVEL = 3;

export function isRowActive(item: NavigationItem, isActive?: NavigationActiveMatcher): boolean {
  // Tells whether the item itself is active, through its own flag or the navigation's matcher
  return !!item.active || (isActive?.(item) ?? false);
}

export function isItemActive(item: NavigationItem, isActive?: NavigationActiveMatcher): boolean {
  // Tells whether the item itself or one of its descendants is active
  return (
    isRowActive(item, isActive) ||
    (item.children?.some((child) => isItemActive(child, isActive)) ?? false)
  );
}

export function hasNestedItems(item: NavigationItem): boolean {
  // Tells whether the item has items to nest below it
  return (item.children?.length ?? 0) > 0;
}

export function itemKey(item: NavigationItem): string {
  // Identifies an item among its siblings, by its id or, without one, its label
  return item.id ?? item.label;
}

export function branchKey(sectionIndex: number, item: NavigationItem): string {
  // Identifies a top-level item across sections, for the open state the navigation keeps
  return `${sectionIndex}/${itemKey(item)}`;
}

/**
 * Slots of `mt-navigation`.
 */
export interface NavigationSlots {
  /** Rendered after the label of every item, e.g. for a badge or counter. */
  suffix?: (props: { item: NavigationItem }) => unknown;
}

/**
 * Shared state of `mt-navigation`, provided to the internal sections and items.
 */
export interface NavigationContext {
  linkComponent: ComputedRef<NavigationLinkComponent>;
  orientation: ComputedRef<NavigationOrientation>;
  /** Tells whether the item itself is active. */
  isRowActive: (item: NavigationItem) => boolean;
  /** Tells whether the item itself or one of its descendants is active. */
  isItemActive: (item: NavigationItem) => boolean;
  /** The slots of `mt-navigation`, so an item can render the `suffix` slot for itself. */
  slots: Readonly<NavigationSlots>;
  /** Whether the top-level item with the given key is open. The navigation owns this state. */
  isBranchExpanded: (key: string) => boolean;
  /** Reports the user toggling a top-level item. */
  onBranchToggle: (key: string, open: boolean) => void;
  /** Whether the floating panel of the top-level item with the given key is open. Only one is open at a time. */
  isFlyoutOpen: (key: string) => boolean;
  /** Opens or closes the floating panel of a top-level item. Opening one closes any other. */
  onFlyoutToggle: (key: string, open: boolean) => void;
  /** Whether the open floating panel replaced another one, so it slides in sideways instead. */
  flyoutSwitched: ComputedRef<boolean>;
  onNavigate: (item: NavigationItem) => void;
}

export const NAVIGATION_CONTEXT: InjectionKey<NavigationContext> = Symbol("mt-navigation");

export function useNavigationContext(): NavigationContext {
  // Returns the state of the surrounding mt-navigation, or throws if rendered outside one
  const context = inject(NAVIGATION_CONTEXT, null);

  if (!context) {
    throw new Error("mt-navigation items must be rendered inside mt-navigation");
  }

  return context;
}
