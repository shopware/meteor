<template>
  <div
    :id="panelId"
    ref="root"
    class="mt-panel"
    :class="{
      'mt-panel--drawer': isInDrawer,
      [`mt-panel--handle-${handleEdge}`]: hasHandle,
      'mt-panel--resizing': isDragging,
      'mt-panel--resetting': isResetting,
    }"
    :style="panelStyle"
  >
    <div class="mt-panel__body">
      <slot />
    </div>

    <div
      v-if="hasHandle"
      class="mt-panel__handle"
      role="separator"
      aria-orientation="vertical"
      tabindex="0"
      :aria-label="t('resize', { label: context?.label() })"
      :aria-controls="panelId"
      :aria-valuenow="renderedWidth ?? undefined"
      :aria-valuemin="smallestWidth"
      :aria-valuemax="isMounted ? largestWidth() : undefined"
      @pointerdown="startDrag"
      @pointermove="drag"
      @pointerup="dropHandle"
      @pointercancel="interruptDrag"
      @lostpointercapture="interruptDrag"
      @keydown="resizeWithKeyboard"
      @dblclick="reset"
    />
  </div>
</template>

<script lang="ts">
import { PANEL_MARKER } from "./panel-settings";

// Layouts recognize the panel in their slots by this marker, before it renders.
export default {
  [PANEL_MARKER]: true,
};
</script>

<script setup lang="ts">
import {
  computed,
  getCurrentInstance,
  inject,
  nextTick,
  onScopeDispose,
  ref,
  useId,
  useTemplateRef,
  watch,
} from "vue";
import { useMounted, useResizeObserver } from "@vueuse/core";
import { useI18n } from "vue-i18n";
import { isRightToLeft } from "@/utils/dom";
import { useRegistration } from "@/utils/registration";
import {
  PANEL_SLIDE_DURATION,
  defaultPanelSizes,
  panelContextKey,
  type PanelAppearance,
} from "./panel-settings";

/**
 * A panel of `mt-app` or `mt-page`: it names the panel and its trigger, and sets its width, whether
 * it can be resized, whether it can be closed in the desktop layout and whether it is open.
 *
 * @experimental The API may still change in a future release.
 */
const props = withDefaults(
  defineProps<{
    /**
     * The name of the panel's drawer and trigger. Defaults to the name of its slot, such as
     * "Sidebar", translated for English and German.
     */
    label?: string;
    /** The icon of the panel's trigger. Defaults to an icon for its slot. */
    icon?: string;
    /** Shows the panel's trigger also in the desktop layout, where it shows and hides the panel. */
    closable?: boolean;
    /**
     * How the panel is set off from the content: `bordered` in a frame in `mt-app` and with a line
     * on its inner edge in `mt-page`, `plain` without a border. Defaults to `plain` for the
     * navigation and to `bordered` for the other panels.
     *
     * @values bordered, plain
     */
    appearance?: PanelAppearance;
    /**
     * The width in pixels that the panel has until it is resized, and that a double click on its
     * handle returns to. Defaults to 280 for the navigation, to 240 for the start panel, and to 320
     * for the sidebar and the end panel.
     */
    defaultWidth?: number;
    /**
     * The smallest width in pixels, also when resizing. Defaults to 200 for the navigation and the
     * start panel, and to 240 for the sidebar and the end panel.
     */
    minWidth?: number;
    /**
     * The largest width in pixels, also when resizing. Defaults to 400 for the navigation and the
     * start panel, and to 480 for the sidebar and the end panel.
     */
    maxWidth?: number;
    /** Adds a handle on the inner edge to resize the panel in the desktop layout. */
    resizable?: boolean;
  }>(),
  {
    label: undefined,
    icon: undefined,
    closable: false,
    appearance: undefined,
    defaultWidth: undefined,
    minWidth: undefined,
    maxWidth: undefined,
    resizable: false,
  },
);

/**
 * Whether the panel is open in the desktop layout. Alone, it sets whether the panel starts open, and
 * the panel opens and closes itself. With `v-model:open`, the app keeps the state. It doesn't apply
 * to the drawer in the mobile layout, which always starts closed.
 */
const open = defineModel<boolean>("open", { default: true });

/**
 * The current width in pixels. Alone, it sets the width the panel starts with. With `v-model:width`,
 * the app keeps the width, for example to store it. It changes when the user resizes the panel: at
 * the end of a drag, on a key press, or when a double click on the handle resets it.
 */
const width = defineModel<number>("width");

defineSlots<{
  /** The content of the panel, which brings its own landmark, such as an `<aside>`. */
  default?(): unknown;
}>();

const { t } = useI18n({
  messages: {
    en: {
      resize: "Resize {label}",
    },
    de: {
      resize: "Breite von {label} ändern",
    },
  },
});

/** How far the arrow keys move the handle, in pixels. */
const KEYBOARD_STEP = 10;

const context = inject(panelContextKey, null);
const defaults = context ? defaultPanelSizes[context.place] : undefined;
const root = useTemplateRef<HTMLElement>("root");
const panelId = useId();
const isMounted = useMounted();

const vnodeProps = getCurrentInstance()?.vnode.props ?? {};
const isWidthControlled = "width" in vnodeProps && "onUpdate:width" in vnodeProps;

const defaultWidth = computed(() => props.defaultWidth ?? defaults?.width);
const startingWidth = width.value;
const renderedWidth = ref<number | null>(null);
const dragWidth = ref<number | null>(null);
// Keeps the dragged width while a panel closed by a drag slides out.
const closingWidth = ref<number | null>(null);
const isDragging = ref(false);
const isResetting = ref(false);

const isInDrawer = computed(() => context?.isDrawer.value ?? false);
const hasHandle = computed(() => props.resizable && context !== null && !isInDrawer.value);
const canCloseByDrag = computed(() => hasHandle.value && props.closable);
const smallestWidth = computed(() => props.minWidth ?? defaults?.minWidth ?? 0);
const maxWidth = computed(() => props.maxWidth ?? defaults?.maxWidth);

const handleEdge = computed(() =>
  context?.place === "navigation" || context?.place === "start" ? "end" : "start",
);

/** Whether a wider panel moves the handle to the right, which a right-to-left layout mirrors. */
function growsToTheRight() {
  const isMirrored = root.value !== null && isRightToLeft(root.value);

  return (handleEdge.value === "end") !== isMirrored;
}

const panelStyle = computed(() => {
  // A drawer takes the width the panel started with, not one the user resized it to on desktop.
  const shownWidth = isInDrawer.value
    ? startingWidth ?? defaultWidth.value
    : dragWidth.value ?? closingWidth.value ?? width.value ?? defaultWidth.value;

  return {
    "--mt-panel-width": shownWidth === undefined ? undefined : `${shownWidth}px`,
    "--mt-panel-min-width": `${smallestWidth.value}px`,
    "--mt-panel-max-width": maxWidth.value === undefined ? undefined : `${maxWidth.value}px`,
  };
});

/** The largest width: `max-width`, and never more than half of the layout next to the panel. */
function largestWidth() {
  const layoutWidth = context?.layoutWidth() ?? window.innerWidth;

  return Math.min(maxWidth.value ?? Infinity, Math.floor(layoutWidth / 2));
}

function clamp(next: number) {
  return Math.round(Math.min(Math.max(next, smallestWidth.value), largestWidth()));
}

let resetTimeout: ReturnType<typeof setTimeout> | undefined;

function stopResetting() {
  clearTimeout(resetTimeout);
  isResetting.value = false;
}

/**
 * Eases the panel back to `default-width`. Without it, a width the app keeps returns to the default
 * of the panel's place, and the panel's own width to the one it started with.
 */
function reset() {
  stopResetting();
  isResetting.value = true;
  resetTimeout = setTimeout(stopResetting, PANEL_SLIDE_DURATION);

  width.value =
    props.defaultWidth ?? (isWidthControlled ? undefined : startingWidth) ?? defaults?.width;
}

let dragStart: {
  pointerId: number;
  x: number;
  width: number;
  growsToTheRight: boolean;
  userSelect: string;
  cursor: string;
} | null = null;

// How far the pointer has pushed the panel out past its smallest width.
let slideOffset = 0;

function startDrag(event: PointerEvent) {
  if (event.button !== 0 || dragStart || !root.value) return;

  event.preventDefault();
  (event.currentTarget as HTMLElement).setPointerCapture(event.pointerId);

  // Text in the page would otherwise get selected while the pointer moves, and the cursor would
  // change back whenever the pointer runs ahead of the handle.
  const documentStyle = document.documentElement.style;
  dragStart = {
    pointerId: event.pointerId,
    x: event.clientX,
    width: root.value.getBoundingClientRect().width,
    growsToTheRight: growsToTheRight(),
    userSelect: documentStyle.userSelect,
    cursor: documentStyle.cursor,
  };
  documentStyle.userSelect = "none";
  documentStyle.cursor = "col-resize";

  isDragging.value = true;
  stopResetting();
  context?.setResizing(true);
}

function dragTo(x: number) {
  if (!dragStart) return;

  const distance = x - dragStart.x;
  const next = dragStart.width + (dragStart.growsToTheRight ? distance : -distance);
  dragWidth.value = clamp(next);

  if (!canCloseByDrag.value) return;

  // Past its smallest width, the panel slides out with the pointer, as a preview of closing it.
  slideOffset = Math.max(smallestWidth.value - next, 0);
  context?.slideOut(slideOffset);
}

function drag(event: PointerEvent) {
  if (!dragStart || event.pointerId !== dragStart.pointerId) return;

  // Without a pressed button, the pointer was released where the handle didn't hear it.
  if (event.buttons === 0) {
    interruptDrag();
    return;
  }

  dragTo(event.clientX);
}

function dropHandle(event: PointerEvent) {
  if (!dragStart || event.pointerId !== dragStart.pointerId) return;

  // The release position counts too, but a click without moving keeps the width as it is.
  const hasMoved = dragWidth.value !== null || event.clientX !== dragStart.x;
  if (hasMoved) dragTo(event.clientX);

  endDrag(isHalfwayOut());
}

/** Ends a drag that the browser cuts off before the release, as the panel shows it. */
function interruptDrag(event?: PointerEvent) {
  if (!dragStart || (event && event.pointerId !== dragStart.pointerId)) return;

  endDrag(isHalfwayOut());
}

function isHalfwayOut() {
  return slideOffset > 0 && slideOffset >= smallestWidth.value / 2;
}

/** Ends a drag: closes the panel from where it is, or keeps the width it was dragged to. */
function endDrag(closes: boolean) {
  if (!dragStart) return;

  document.documentElement.style.userSelect = dragStart.userSelect;
  document.documentElement.style.cursor = dragStart.cursor;
  dragStart = null;

  const draggedWidth = dragWidth.value;
  dragWidth.value = null;
  isDragging.value = false;
  slideOffset = 0;
  context?.setResizing(false);
  context?.release(closes);

  if (closes) {
    closingWidth.value = draggedWidth;

    // The layout may keep the panel open, for example while a view hides it.
    nextTick(() => {
      if (context?.isOpen()) closingWidth.value = null;
    });
  } else if (draggedWidth !== null) {
    width.value = draggedWidth;
  }
}

function resizeWithKeyboard(event: KeyboardEvent) {
  const current = width.value ?? renderedWidth.value ?? smallestWidth.value;
  const growsRight = growsToTheRight();
  const grow = growsRight ? "ArrowRight" : "ArrowLeft";
  const shrink = growsRight ? "ArrowLeft" : "ArrowRight";

  let next: number;

  switch (event.key) {
    case grow:
      next = current + KEYBOARD_STEP;
      break;
    case shrink:
      next = current - KEYBOARD_STEP;
      break;
    case "Home":
      next = smallestWidth.value;
      break;
    case "End":
      next = largestWidth();
      break;
    default:
      return;
  }

  event.preventDefault();
  width.value = clamp(next);
}

useResizeObserver(root, ([entry]) => {
  if (entry) {
    renderedWidth.value = Math.round(
      entry.borderBoxSize?.[0]?.inlineSize ?? entry.contentRect.width,
    );
  }
});

watch(
  () => context?.isOpen(),
  (isOpen) => {
    if (isOpen) closingWidth.value = null;
  },
);

// A panel inside another component reports its options from here.
if (context) {
  useRegistration(() =>
    context.registerOptions(() => ({
      label: props.label,
      icon: props.icon,
      closable: props.closable,
      appearance: props.appearance,
    })),
  );

  useRegistration(() => context.registerOpen(open));
}

// Restores the page's selection and cursor when the panel unmounts mid-drag.
onScopeDispose(() => {
  endDrag(false);
  stopResetting();
});
</script>

<style scoped>
.mt-panel {
  --mt-panel-handle-width: var(--scale-size-16);

  position: relative;
  display: flex;
  flex: 1 1 0;
  flex-direction: column;
  box-sizing: border-box;
  width: var(--mt-panel-width, auto);
  min-width: var(--mt-panel-min-width, 0);
  /* Half of the page around it, or of the viewport. */
  max-width: min(var(--mt-panel-max-width, 50cqw), 50cqw);
  min-height: 0;
  border-radius: inherit;
}

/* In a drawer, the panel is at most as wide as the drawer, which ends before the screen's edge. */
.mt-panel--drawer {
  max-width: min(var(--mt-panel-max-width, 100%), 100%);
}

.mt-panel--resetting {
  transition: width var(--mt-panel-slide-duration) var(--mt-panel-slide-easing);
}

.mt-panel__body {
  display: flex;
  flex: 1 1 auto;
  flex-direction: column;
  min-height: 0;
  overflow: auto;
  overscroll-behavior: contain;
  /* Clips the content to the corners of a framed region. */
  border-radius: inherit;
}

.mt-panel__handle {
  position: absolute;
  z-index: 1;
  inset-block: 0;
  width: var(--mt-panel-handle-width);
  cursor: col-resize;
  outline: none;
  touch-action: none;
}

/*
 * The handle reaches 4px over the nearest visible edge on the side of the scrollbar next to it (the
 * panel's own one at its end, the neighbor's one at its start), and 12px over the other side. The
 * layout sets the distance to that edge as `--mt-panel-edge-offset`.
 */
.mt-panel--handle-end > .mt-panel__handle {
  inset-inline-end: calc(-1 * var(--scale-size-12) - var(--mt-panel-edge-offset, 0px));
}

.mt-panel--handle-start > .mt-panel__handle {
  inset-inline-start: calc(-1 * var(--scale-size-4) - var(--mt-panel-edge-offset, 0px));
}

/* A line on the edge, fading out towards the top and the bottom. */
.mt-panel__handle::after {
  content: "";
  position: absolute;
  inset-block: 0;
  inset-inline-start: calc(var(--scale-size-4) - var(--scale-size-2) / 2);
  width: var(--scale-size-2);
  background-image: linear-gradient(
    to bottom,
    transparent,
    var(--color-border-primary-default) 30%,
    var(--color-border-primary-default) 70%,
    transparent
  );
  opacity: 0;
  transition: opacity 100ms ease-out;
}

.mt-panel__handle:hover::after,
.mt-panel__handle:focus-visible::after,
.mt-panel--resizing > .mt-panel__handle::after {
  opacity: 1;
}

.mt-panel__handle:focus-visible::after {
  background-image: none;
  background-color: var(--color-border-brand-default);
}

/*
 * The cursor changes right away, while the line follows after a moment, so passing the edge doesn't
 * flash it. Keyboard focus and dragging show it at once.
 */
.mt-panel__handle:hover::after {
  transition-delay: 300ms;
}

.mt-panel__handle:focus-visible::after,
.mt-panel--resizing > .mt-panel__handle::after {
  transition-delay: 0ms;
}

@media (prefers-reduced-motion: reduce) {
  .mt-panel--resetting,
  .mt-panel__handle::after {
    transition: none;
  }
}
</style>
