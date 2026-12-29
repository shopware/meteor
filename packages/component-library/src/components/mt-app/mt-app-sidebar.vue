<template>
  <aside class="mt-app-sidebar">
    <header v-if="hasSlotContent($slots.header)" class="mt-app-sidebar__header">
      <slot name="header" />
    </header>

    <div v-if="hasSlotContent($slots.actions)" class="mt-app-sidebar__actions">
      <slot name="actions" />
    </div>

    <mt-scroll-area class="mt-app-sidebar__body" :fade-size="48">
      <mt-navigation
        :sections="sections"
        :active-item="activeItem"
        :link-component="linkComponent"
        :aria-label="ariaLabel"
        @item-click="onItemClick"
      >
        <template v-if="$slots.suffix" #suffix="slotProps">
          <slot name="suffix" v-bind="slotProps" />
        </template>
      </mt-navigation>
    </mt-scroll-area>

    <footer v-if="hasSlotContent($slots.footer)" class="mt-app-sidebar__footer">
      <slot name="footer" />
    </footer>
  </aside>
</template>

<script setup lang="ts">
import { inject } from "vue";
import MtNavigation, {
  type NavigationItem,
  type NavigationLinkComponent,
  type NavigationSection,
} from "@/components/mt-navigation/mt-navigation.vue";
import { panelContextKey } from "@/components/mt-panel/panel-settings";
import MtScrollArea from "@/components/mt-scroll-area/mt-scroll-area.vue";
import { hasSlotContent } from "@/utils/slot";

/**
 * The main navigation of an application in a sidebar: a fixed header and footer around the
 * navigation, which scrolls between them. It is a complementary landmark (`<aside>`).
 *
 * @experimental The API may still change in a future release.
 */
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
}>();

const emit = defineEmits<{
  /**
   * Emitted when an item with a `to` or `href` is clicked. Items that only toggle nested items do not emit it.
   */
  "item-click": [item: NavigationItem];
}>();

defineSlots<{
  /** A fixed area at the top, for example `mt-brand`. */
  header?: () => unknown;
  /** Buttons below the header, for example to open the notifications. */
  actions?: () => unknown;
  /** Rendered after the label of every item, e.g. for a badge or counter. */
  suffix?: (props: { item: NavigationItem }) => unknown;
  /** A fixed area at the bottom, for example `mt-user-menu`. */
  footer?: () => unknown;
}>();

const panel = inject(panelContextKey, null);

function onItemClick(item: NavigationItem) {
  // A drawer closes with the choice of a page, also in an app without Vue Router.
  if (panel?.isDrawer.value) panel.close();

  emit("item-click", item);
}
</script>

<style scoped>
.mt-app-sidebar {
  display: flex;
  flex-direction: column;
  flex-shrink: 0;
  gap: var(--scale-size-16);
  /* Fills an mt-panel, and is as wide as a panel by default without one. */
  width: var(--mt-panel-width, 320px);
  max-width: 100%;
  height: 100%;
  min-height: 0;
  padding: var(--scale-size-8);
  color: var(--color-text-primary-default);
}

.mt-app-sidebar__header,
.mt-app-sidebar__actions,
.mt-app-sidebar__footer {
  flex: 0 0 auto;
}

.mt-app-sidebar__header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--scale-size-12);
  min-width: 0;
}

/* Lines the logo up with the icons of the navigation. */
.mt-app-sidebar__header :deep(.mt-brand) {
  padding-inline-start: var(--scale-size-10);
  padding-top: var(--scale-size-8);
}

.mt-app-sidebar__actions {
  display: flex;
  gap: var(--scale-size-8);
}

.mt-app-sidebar__body {
  flex: 1 1 0;
  min-height: 0;
}
</style>
