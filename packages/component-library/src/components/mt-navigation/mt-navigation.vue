<template>
  <nav
    class="mt-navigation"
    :class="{ 'mt-navigation--horizontal': orientation === 'horizontal' }"
    :aria-labelledby="navigationLabelId"
  >
    <h2 :id="navigationLabelId" class="visually-hidden">
      {{ ariaLabel ?? t("navigationLabel") }}
    </h2>

    <!-- eslint-disable-next-line vuejs-accessibility/no-static-element-interactions -- Handles the keys of the links inside. -->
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
import MtNavigationSection from "./_internal/mt-navigation-section.vue";
import {
  NAVIGATION_CONTEXT,
  branchKey,
  hasNestedItems,
  isItemActive,
  itemKey,
  type NavigationItem,
  type NavigationLinkComponent,
  type NavigationOrientation,
  type NavigationSection,
  type NavigationSlots,
} from "./_internal/mt-navigation-context";
import { moveLinkFocus } from "./_internal/mt-navigation-focus";
import { useActiveRouteItem } from "@/utils/router";

export type {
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
    ariaLabel?: string;
    /**
     * The `id` of the item that is the current page, for pages that the navigation can't find on its
     * own. On the other pages, the navigation picks the item whose `to` points to the current route
     * of Vue Router or to a page above it, the most specific one when several do.
     */
    activeItem?: string;
    /**
     * Direction the top-level items run in. Horizontal items show their nested items in a floating
     * panel that opens on hover, or on click with the keyboard or touch.
     */
    orientation?: NavigationOrientation;
  }>(),
  {
    linkComponent: "router-link",
    ariaLabel: undefined,
    activeItem: undefined,
    orientation: "vertical",
  },
);

const emit = defineEmits<{
  /**
   * Emitted when an item with a `to` or `href` is clicked. Items that only toggle nested items do not emit it.
   */
  "item-click": [item: NavigationItem];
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

const openFlyoutKey = ref<string | null>(null);

// Set when the open panel took over from another open panel instead of opening from closed
const flyoutSwitched = ref(false);

const branches = computed(() =>
  props.sections.flatMap((section, sectionIndex) =>
    section.items.map((item) => ({ key: branchKey(sectionIndex, item), item })),
  ),
);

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
  return !!item.active || (!!item.id && item.id === props.activeItem);
}

function matchesCurrentPage(item: NavigationItem) {
  return isSetByApp(item) || item === activeRouteItem.value;
}

function isActiveItem(item: NavigationItem) {
  return isItemActive(item, matchesCurrentPage);
}

const hasActiveItem = computed(() => branches.value.some((branch) => isActiveItem(branch.item)));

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
  onItemClick: (item) => {
    openFlyoutKey.value = null;
    emit("item-click", item);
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
  return expandedKeys.value.includes(key);
}

function expandBranch(key: string) {
  if (!isBranchExpanded(key)) expandedKeys.value = [...expandedKeys.value, key];
}

function collapseBranch(key: string) {
  expandedKeys.value = expandedKeys.value.filter((expanded) => expanded !== key);
}

/** Opening an item closes the others, except the one holding the active item. */
function onBranchToggle(key: string, open: boolean) {
  if (!open) {
    collapseBranch(key);
    return;
  }

  collapseInactiveBranches(key);
  expandBranch(key);
}

// A late close of the previous panel, e.g. from its hover timer, leaves the new one open.
function onFlyoutToggle(key: string, open: boolean) {
  if (open) {
    flyoutSwitched.value = openFlyoutKey.value !== null && openFlyoutKey.value !== key;
    openFlyoutKey.value = key;
  } else if (openFlyoutKey.value === key) {
    openFlyoutKey.value = null;
  }
}

function collapseInactiveBranches(exceptKey: string | null) {
  expandedKeys.value = expandedKeys.value.filter((key) => {
    if (key === exceptKey) {
      return true;
    }

    const branch = branches.value.find((candidate) => candidate.key === key);

    return branch ? isActiveItem(branch.item) : false;
  });
}

function openBranchOfActiveItem() {
  if (!hasActiveItem.value) {
    return;
  }

  const ownerKey = activeOwnerKey.value;

  collapseInactiveBranches(ownerKey);

  if (ownerKey) {
    expandBranch(ownerKey);
  }
}

function onNavigationKeydown(event: KeyboardEvent) {
  if (!navBodyElement.value) return;

  moveLinkFocus(
    navBodyElement.value,
    event,
    props.orientation === "horizontal"
      ? { next: "ArrowRight", previous: "ArrowLeft" }
      : { next: "ArrowDown", previous: "ArrowUp" },
  );
}
</script>

<style scoped>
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
