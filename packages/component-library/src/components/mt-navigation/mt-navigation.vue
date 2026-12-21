<template>
  <nav
    class="mt-navigation"
    :class="{ 'mt-navigation--horizontal': orientation === 'horizontal' }"
    :aria-labelledby="navigationLabelId"
  >
    <h2 :id="navigationLabelId" class="visually-hidden">
      {{ label ?? t("navigationLabel") }}
    </h2>

    <div ref="navBodyElement" class="mt-navigation__body" @keydown="onNavigationKeydown">
      <mt-navigation-section
        v-for="(section, index) in sections"
        :key="index"
        :section="section"
        :section-index="index"
      />
    </div>
  </nav>
</template>

<script setup lang="ts">
import { computed, provide, ref, useId, watch } from "vue";
import { useI18n } from "vue-i18n";
import { isRightToLeft } from "@/utils/dom";
import MtNavigationSection from "./_internal/mt-navigation-section.vue";
import {
  NAVIGATION_CONTEXT,
  branchKey,
  hasNestedItems,
  isItemActive,
  isRowActive,
  itemKey,
  type NavigationActiveMatcher,
  type NavigationItem,
  type NavigationLinkComponent,
  type NavigationOrientation,
  type NavigationSection,
  type NavigationSlots,
} from "./_internal/mt-navigation-context";
import { moveLinkFocus } from "./_internal/mt-navigation-focus";
import { useActiveRouteItem } from "@/utils/router";

export type {
  NavigationActiveMatcher,
  NavigationItem,
  NavigationLinkComponent,
  NavigationLinkTarget,
  NavigationOrientation,
  NavigationSection,
} from "./_internal/mt-navigation-context";

/**
 * The main navigation of an application, with sections and up to three levels of nested items.
 *
 * @experimental The API may still change in a future release.
 */
const props = withDefaults(
  defineProps<{
    /**
     * The sections of the navigation, each holding its items. Items nest through `children`.
     */
    sections: NavigationSection[];
    /**
     * Component rendering the navigation links. Receives the target of an item as `to`.
     */
    linkComponent?: NavigationLinkComponent;
    /**
     * Accessible name of the navigation. Defaults to the translated "Main". Pass another name when
     * the page has more than one `mt-navigation`, for example "Settings".
     */
    label?: string;
    /**
     * Tells whether an item is the current page, for pages that the navigation can't find on its
     * own. On the other pages, the navigation picks the item whose `to` points to the current route
     * of Vue Router or to a page above it, the most specific one when several do.
     */
    isActive?: NavigationActiveMatcher;
    /**
     * Direction the top-level items run in. Horizontal items show their nested items in a floating
     * panel that opens on hover, or on click with the keyboard or touch.
     */
    orientation?: NavigationOrientation;
  }>(),
  {
    linkComponent: "router-link",
    label: undefined,
    isActive: undefined,
    orientation: "vertical",
  },
);

const emit = defineEmits<{
  /**
   * Emitted when an item with a `to` or `href` is clicked. Items that only toggle nested items do not emit it.
   */
  (e: "navigate", item: NavigationItem): void;
}>();

const slots = defineSlots<NavigationSlots>();

const { t } = useI18n({
  messages: {
    en: {
      navigationLabel: "Main",
    },
    de: {
      navigationLabel: "Hauptmenü",
    },
  },
});

const navigationLabelId = `mt-navigation-label-${useId()}`;

const navBodyElement = ref<HTMLElement | null>(null);

// Keys of the open top-level items. Nested items keep their own open state.
const expandedKeys = ref<string[]>([]);

// Key of the top-level item whose floating panel is open, in a horizontal navigation
const openFlyoutKey = ref<string | null>(null);

// Set when the open panel took over from another open panel instead of opening from closed
const flyoutSwitched = ref(false);

// The top-level items of every section, with the keys their open state is kept under
const branches = computed(() =>
  props.sections.flatMap((section, sectionIndex) =>
    section.items.map((item) => ({ key: branchKey(sectionIndex, item), item })),
  ),
);

// Every item of the navigation, nested items included
const allItems = computed(() => {
  const flatten = (items: NavigationItem[]): NavigationItem[] =>
    items.flatMap((item) => [item, ...flatten(item.children ?? [])]);

  return flatten(props.sections.flatMap((section) => section.items));
});

// The item linking to the current route, unless the app names the current page
const activeRouteItem = useActiveRouteItem(() =>
  allItems.value.some(isSetByApp) ? [] : allItems.value,
);

function isSetByApp(item: NavigationItem) {
  // Tells whether the app names the item as the current page, through its flag or `isActive`
  return isRowActive(item, props.isActive);
}

function matchesCurrentPage(item: NavigationItem) {
  // Tells whether the item is the current page, named by the app or found from the current route
  return isSetByApp(item) || item === activeRouteItem.value;
}

function isActiveItem(item: NavigationItem) {
  // Tells whether the item or one of its descendants is active
  return isItemActive(item, matchesCurrentPage);
}

const hasActiveItem = computed(() => branches.value.some((branch) => isActiveItem(branch.item)));

// The top-level branch holding the active item, if the active item sits inside a branch
const activeOwnerKey = computed(
  () =>
    branches.value.find((branch) => hasNestedItems(branch.item) && isActiveItem(branch.item))
      ?.key ?? null,
);

// Changes whenever the active item moves, also within the branch already holding it
const activeRowSignature = computed(() =>
  branches.value
    .filter((branch) => isActiveItem(branch.item))
    .map((branch) => {
      const activeChild = branch.item.children?.find(isActiveItem);

      return `${branch.key}/${activeChild ? itemKey(activeChild) : ""}`;
    })
    .join(","),
);

provide(NAVIGATION_CONTEXT, {
  linkComponent: computed(() => props.linkComponent),
  orientation: computed(() => props.orientation),
  isRowActive: matchesCurrentPage,
  isItemActive: isActiveItem,
  slots,
  isBranchExpanded,
  onBranchToggle,
  isFlyoutOpen: (key) => openFlyoutKey.value === key,
  onFlyoutToggle,
  flyoutSwitched: computed(() => flyoutSwitched.value),
  onNavigate: (item) => {
    // Choosing a page closes the open floating panel
    openFlyoutKey.value = null;
    emit("navigate", item);
  },
});

watch(activeRowSignature, openBranchOfActiveItem, { immediate: true });

watch(
  () => props.orientation,
  () => {
    openFlyoutKey.value = null;
  },
);

function isBranchExpanded(key: string) {
  // Tells whether the top-level item with this key is open
  return expandedKeys.value.includes(key);
}

function expandBranch(key: string) {
  // Opens the top-level item with this key
  if (!isBranchExpanded(key)) {
    expandedKeys.value = [...expandedKeys.value, key];
  }
}

function collapseBranch(key: string) {
  // Closes the top-level item with this key
  expandedKeys.value = expandedKeys.value.filter((expanded) => expanded !== key);
}

function onBranchToggle(key: string, open: boolean) {
  // Applies a user toggle: opening an item closes the others, except the one holding the active
  // item
  if (!open) {
    collapseBranch(key);
    return;
  }

  collapseInactiveBranches(key);
  expandBranch(key);
}

function onFlyoutToggle(key: string, open: boolean) {
  // Opens the panel with this key in place of any other, or closes it if it is still the open one.
  // A late close of the previous panel, e.g. from its hover timer, leaves the new one open.
  if (open) {
    flyoutSwitched.value = openFlyoutKey.value !== null && openFlyoutKey.value !== key;
    openFlyoutKey.value = key;
  } else if (openFlyoutKey.value === key) {
    openFlyoutKey.value = null;
  }
}

function collapseInactiveBranches(exceptKey: string | null) {
  // Closes every open item that neither holds the active item nor matches the given key
  expandedKeys.value = expandedKeys.value.filter((key) => {
    if (key === exceptKey) {
      return true;
    }

    const branch = branches.value.find((candidate) => candidate.key === key);

    return branch ? isActiveItem(branch.item) : false;
  });
}

function openBranchOfActiveItem() {
  // Opens the item holding the active item and closes the others; leaves the tree alone if nothing is active
  if (!hasActiveItem.value) {
    return;
  }

  const ownerKey = activeOwnerKey.value;

  // Branches only stay open while they hold the active item
  collapseInactiveBranches(ownerKey);

  if (ownerKey) {
    expandBranch(ownerKey);
  }
}

function onNavigationKeydown(event: KeyboardEvent) {
  // Moves focus between the visible links with the arrow keys of the orientation, Home and End
  if (!navBodyElement.value) {
    return;
  }

  moveLinkFocus(navBodyElement.value, event, arrowKeys(navBodyElement.value));
}

function arrowKeys(body: HTMLElement) {
  // The keys that follow the items: down the list, or along the bar, which a right-to-left layout mirrors
  if (props.orientation !== "horizontal") {
    return { next: "ArrowDown", previous: "ArrowUp" };
  }

  return isRightToLeft(body)
    ? { next: "ArrowLeft", previous: "ArrowRight" }
    : { next: "ArrowRight", previous: "ArrowLeft" };
}
</script>

<style>
.mt-navigation {
  white-space: nowrap;
}

.mt-navigation__body {
  position: relative;
  display: flex;
  flex-direction: column;
  gap: var(--scale-size-16);
}

.mt-navigation--horizontal .mt-navigation__body {
  flex-direction: row;
  align-items: center;
}
</style>
