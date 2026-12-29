<template>
  <div ref="root" class="mt-app-header" :class="{ 'is--mobile': isMobile }">
    <mt-panel-trigger-button
      v-if="navigationTrigger"
      :label="navigationTrigger.label"
      :icon="navigationTrigger.icon"
      :expanded="navigationTrigger.expanded"
      :controls="navigationTrigger.controls"
      @click="navigationTrigger.toggle"
    />

    <template v-if="isMobile">
      <mt-panel-trigger-button
        :label="t('navigation')"
        icon="regular-bars"
        :expanded="isDrawerOpen"
        :controls="isDrawerMounted ? drawerId : undefined"
        @click="isDrawerOpen = !isDrawerOpen"
      />

      <mt-drawer
        v-if="isDrawerMounted"
        :id="drawerId"
        v-model:open="isDrawerOpen"
        side="start"
        :heading="t('navigation')"
      >
        <mt-app-sidebar
          :sections="sections"
          :active-item="activeItem"
          :link-component="linkComponent"
          :aria-label="ariaLabel"
          @item-click="onDrawerItemClick"
        >
          <template #header>
            <slot name="header-start" :is-mobile="isMobile" />
          </template>

          <template v-if="$slots.suffix" #suffix="slotProps">
            <slot name="suffix" v-bind="slotProps" />
          </template>

          <template #footer>
            <slot name="header-end" :is-mobile="isMobile" />
          </template>
        </mt-app-sidebar>
      </mt-drawer>
    </template>

    <template v-else>
      <div
        v-if="hasSlotContent($slots['header-start'], { isMobile })"
        class="mt-app-header__header-start"
      >
        <slot name="header-start" :is-mobile="isMobile" />
      </div>

      <mt-scroll-area orientation="horizontal" class="mt-app-header__navigation">
        <mt-navigation
          orientation="horizontal"
          :sections="sections"
          :active-item="activeItem"
          :link-component="linkComponent"
          :aria-label="ariaLabel"
          @item-click="emit('item-click', $event)"
        >
          <template v-if="$slots.suffix" #suffix="slotProps">
            <slot name="suffix" v-bind="slotProps" />
          </template>
        </mt-navigation>
      </mt-scroll-area>
    </template>

    <div
      v-if="sidebarTrigger || hasSlotContent($slots.actions, { isMobile })"
      class="mt-app-header__actions"
    >
      <slot name="actions" :is-mobile="isMobile" />

      <mt-panel-trigger-button
        v-if="sidebarTrigger"
        :label="sidebarTrigger.label"
        :icon="sidebarTrigger.icon"
        :expanded="sidebarTrigger.expanded"
        :controls="sidebarTrigger.controls"
        @click="sidebarTrigger.toggle"
      />
    </div>

    <div
      v-if="!isMobile && hasSlotContent($slots['header-end'], { isMobile })"
      class="mt-app-header__header-end"
    >
      <slot name="header-end" :is-mobile="isMobile" />
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, ref, shallowRef, useId, useTemplateRef, watch } from "vue";
import { useResizeObserver } from "@vueuse/core";
import { useI18n } from "vue-i18n";
import MtAppSidebar from "./mt-app-sidebar.vue";
import MtNavigation, {
  type NavigationItem,
  type NavigationLinkComponent,
  type NavigationSection,
} from "@/components/mt-navigation/mt-navigation.vue";
import MtScrollArea from "@/components/mt-scroll-area/mt-scroll-area.vue";
import MtDrawer from "@/components/_internal/mt-drawer/mt-drawer.vue";
import MtPanelTriggerButton from "@/components/_internal/mt-panel-region/mt-panel-trigger-button.vue";
import { useAppPanelTrigger } from "./_internal/mt-app-context";
import { useRouteChange } from "@/utils/router";
import { hasSlotContent } from "@/utils/slot";

interface AppHeaderSlotProps {
  /** Whether the header uses the mobile layout, in which the navigation is in a drawer. */
  isMobile: boolean;
}

/**
 * The main navigation of an application in its header: the start, the navigation, the actions and
 * the end side by side. In the mobile layout, below `breakpoint`, the start, the navigation and the end
 * move into a drawer that opens from a button, while the actions stay in the header. In the
 * `header` slot of `mt-app`, it shows the triggers of the shell's navigation at its start and of
 * the shell's sidebar after the actions, instead of the pages.
 *
 * @experimental The API may still change in a future release.
 */
const props = withDefaults(
  defineProps<{
    /** The sections of the navigation, each holding its items, as for `mt-navigation`. */
    sections: NavigationSection[];
    /**
     * The `id` of the item that is the current page, for pages the navigation can't find on its own,
     * as in `mt-navigation`.
     */
    activeItem?: string;
    /**
     * Component rendering the navigation links, as for `mt-navigation`. Receives the target of an item as
     * `to`. Defaults to `router-link`.
     */
    linkComponent?: NavigationLinkComponent;
    /** Accessible name of the navigation, as for `mt-navigation`. Defaults to the translated "Main". */
    ariaLabel?: string;
    /**
     * The header width in pixels below which the start, the navigation and the end move into a
     * drawer. `0` keeps them in the header.
     */
    breakpoint?: number;
  }>(),
  {
    activeItem: undefined,
    linkComponent: undefined,
    ariaLabel: undefined,
    breakpoint: 1024,
  },
);

const emit = defineEmits<{
  /**
   * Emitted when an item with a `to` or `href` is clicked. Items that only toggle nested items do not emit it.
   */
  "item-click": [item: NavigationItem];
}>();

defineSlots<{
  /** The start of the header, for example `mt-brand`. Moves into the drawer in the mobile layout. */
  "header-start"?: (props: AppHeaderSlotProps) => unknown;
  /**
   * Buttons after the navigation, followed by the trigger of the shell's sidebar. They stay in the
   * header in the mobile layout.
   */
  actions?: (props: AppHeaderSlotProps) => unknown;
  /** Rendered after the label of every item of the navigation, e.g. for a badge or counter. */
  suffix?: (props: { item: NavigationItem }) => unknown;
  /** The end of the header, for example `mt-user-menu`. Moves into the drawer in the mobile layout. */
  "header-end"?: (props: AppHeaderSlotProps) => unknown;
}>();

const { t } = useI18n({
  messages: {
    en: { navigation: "Navigation" },
    de: { navigation: "Navigation" },
  },
});

const rootElement = useTemplateRef<HTMLElement>("root");
const drawerId = useId();

// Unknown until measured, so the server markup and the first client render both show the desktop
// layout.
const headerWidth = ref<number | null>(null);
const isDrawerOpen = shallowRef(false);
// The drawer mounts when it first opens. Mounted with the switch to the mobile layout, which
// happens in the ResizeObserver callback, its own observers make the browser report a loop error.
const isDrawerMounted = shallowRef(false);

const navigationTrigger = useAppPanelTrigger(() => "navigation");
const sidebarTrigger = useAppPanelTrigger(() => "sidebar");

const isMobile = computed(
  () => headerWidth.value !== null && props.breakpoint > 0 && headerWidth.value < props.breakpoint,
);

// A hidden header has no width. It keeps the last one, so it doesn't switch layouts unseen.
useResizeObserver(rootElement, ([entry]) => {
  const width = entry?.borderBoxSize?.[0]?.inlineSize ?? entry?.contentRect.width;

  if (width) headerWidth.value = width;
});

function onDrawerItemClick(item: NavigationItem) {
  isDrawerOpen.value = false;
  emit("item-click", item);
}

watch(isDrawerOpen, (open) => {
  if (open) isDrawerMounted.value = true;
});

watch(isMobile, (mobile) => {
  if (mobile) return;

  isDrawerOpen.value = false;
  isDrawerMounted.value = false;
});

useRouteChange({
  onNavigate() {
    isDrawerOpen.value = false;
  },
});
</script>

<style scoped>
.mt-app-header {
  display: flex;
  align-items: center;
  gap: var(--scale-size-12);
  min-width: 0;
  min-height: var(--scale-size-56);
  padding-inline: var(--scale-size-8);
}

.mt-app-header__header-start,
.mt-app-header__actions,
.mt-app-header__header-end {
  display: flex;
  flex: none;
  align-items: center;
}

.mt-app-header__navigation {
  flex: 1 1 auto;
  min-width: 0;
}

.mt-app-header__actions {
  gap: var(--scale-size-4);
}

.mt-app-header.is--mobile .mt-app-header__actions {
  margin-inline-start: auto;
}
</style>
