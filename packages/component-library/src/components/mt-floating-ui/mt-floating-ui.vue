<template>
  <div ref="floatingUi" class="mt-floating-ui" :class="{ 'mt-floating-ui--detached': detached }">
    <div v-if="!detached" ref="floatingUiTrigger" class="mt-floating-ui__trigger">
      <slot name="trigger" />
    </div>
    <Teleport :defer="deferTeleport" :to="teleportTarget ?? 'body'">
      <div
        v-if="isOpened"
        ref="floatingUiContent"
        v-on-click-outside="onClickOutside"
        class="mt-floating-ui__content"
        :class="{ 'mt-floating-ui__content--constrained': constrainToViewport }"
        :data-show="isOpened"
        tabindex="0"
        :style="contentStyles"
      >
        <div
          v-if="showArrow"
          ref="floatingUiArrow"
          class="mt-floating-ui__arrow"
          data-popper-arrow
        />

        <transition name="popoverTransition">
          <slot
            :reference-element-width="referenceElementWidth"
            :reference-element-height="referenceElementHeight"
          />
        </transition>
      </div>
    </Teleport>
  </div>
</template>

<script setup lang="ts">
import { ref, onBeforeUnmount, watch, nextTick, computed } from "vue";
import type { AutoUpdateOptions, ComputePositionConfig } from "@floating-ui/dom";
import {
  computePosition,
  autoUpdate,
  offset as floatingUiOffset,
  arrow,
  flip,
  shift,
  size,
  hide,
} from "@floating-ui/dom";
import { vOnClickOutside } from "@vueuse/components";
import { useModalFocusTrapContainer } from "@/components/mt-modal/composables/useModalFocusTrapContainer";

export type MtFloatingUiProps = {
  isOpened: boolean;
  floatingUiOptions?: Partial<ComputePositionConfig>;
  showArrow?: boolean;
  offset?: number;
  autoUpdateOptions?: Partial<AutoUpdateOptions>;
  /**
   * If true, the floating UI content will match the width of the reference element.
   */
  matchReferenceWidth?: boolean;
  /**
   * Keep the floating content within the viewport, hide it when the reference
   * is fully clipped, and make the root element of the default slot scroll
   * when the content is larger than the available space. Defaults to false.
   */
  constrainToViewport?: boolean;
  /**
   * Minimum distance between constrained content and the viewport edges.
   * Defaults to 16 pixels.
   */
  viewportPadding?: number;
  /**
   * An external DOM element to anchor the floating content to, instead of the
   * built-in trigger slot wrapper
   */
  anchorElement?: HTMLElement | null;
  /**
   * When true, the trigger slot is not rendered and the root wrapper is not displayed
   * Use with `anchorElement`.
   */
  detached?: boolean;
  /**
   * CSS selector or DOM element target for the floating content. Defaults to `body`.
   * Use a container target when the floating content must stay inside a focus boundary.
   */
  teleportTarget?: string | HTMLElement;
};

const props = defineProps<MtFloatingUiProps>();

const emit = defineEmits<{
  (e: "close"): void;
}>();

// eslint-disable-next-line prefer-const
let floatingUiContent = ref<HTMLElement | null>(null);
const floatingUiTrigger = ref<HTMLElement | null>(null);
const floatingUiArrow = ref<HTMLElement | null>(null);
const floatingUi = ref<HTMLElement | null>(null);
const referenceElementHeight = ref<number>(0);
const referenceElementWidth = ref<number>(0);
let cleanup: () => void;

useModalFocusTrapContainer(floatingUiContent);

const originalParentContainer = floatingUiContent.value?.parentElement;

// A selector target may be rendered in the same pass as this component (e.g.
// the `.mt-modal` it is placed in), so it can only be resolved after that
// render. Other targets keep mounting synchronously: before Vue 3.5.32 a
// deferred Teleport throws when it is unmounted before its deferred mount ran
// (removed in the same flush, or inside a Suspense that is still pending).
// Not reactive on purpose: `defer` only matters on mount, and early Vue 3.5
// releases recurse endlessly when it is switched on after mounting.
const deferTeleport = typeof props.teleportTarget === "string";

const contentStyles = computed(() => {
  const styles: Record<string, string> = {};

  if (props.matchReferenceWidth) {
    styles.width = `${referenceElementWidth.value}px`;
  }

  return styles;
});

const createFloatingUi = () => {
  const referenceEl = props.anchorElement ?? floatingUiTrigger.value;

  if (!referenceEl || !floatingUiContent.value) {
    return;
  }

  // add given classes also to popover element
  const givenClasses = [...(floatingUi.value?.classList.values() ?? [])].filter(
    (c) => c !== "mt-floating-ui",
  ) as string[];
  floatingUiContent.value.classList.add(...givenClasses);

  // `middleware` is pulled out so consumer-supplied middleware extends the
  // defaults instead of replacing them via the config spread below.
  const { middleware: consumerMiddleware, ...consumerOptions } = props.floatingUiOptions ?? {};

  cleanup = autoUpdate(
    referenceEl,
    floatingUiContent.value as HTMLElement,
    () => {
      if (!referenceEl || !floatingUiContent.value) {
        return;
      }

      const constrain = props.constrainToViewport;
      const viewportPadding = Math.max(0, props.viewportPadding ?? 16);
      // The content is teleported, so constrain its position and size to the
      // viewport instead of the reference's scroll containers. `boundary` keeps
      // its default, the clipping ancestors of the content itself: there are
      // none below `body`, but a teleport target that clips its fixed
      // descendants (a transformed element with hidden overflow, for example)
      // narrows the boundary to the area it leaves visible.
      const viewportBoundaryOptions = {
        rootBoundary: "viewport" as const,
        padding: viewportPadding,
      };
      const arrowMiddleware =
        props.showArrow && floatingUiArrow.value ? [arrow({ element: floatingUiArrow.value })] : [];

      computePosition(referenceEl, floatingUiContent.value as HTMLElement, {
        placement: "bottom-start",
        strategy: "fixed",
        ...consumerOptions,
        middleware: [
          floatingUiOffset(props.offset ?? 6),
          ...(constrain ? [] : arrowMiddleware),
          flip(constrain ? { crossAxis: false, ...viewportBoundaryOptions } : undefined),
          ...(constrain ? [shift(viewportBoundaryOptions)] : []),
          ...(consumerMiddleware ?? []),
          size({
            // The content is teleported, so use the viewport (narrowed by a
            // clipping teleport target) instead of the reference's scroll
            // containers to determine the available size.
            ...(constrain ? viewportBoundaryOptions : {}),
            apply({ rects, availableWidth, availableHeight, elements }) {
              referenceElementWidth.value = rects.reference.width ?? 0;
              referenceElementHeight.value = rects.reference.height ?? 0;

              if (constrain) {
                elements.floating.style.setProperty(
                  "--mt-floating-ui-max-width",
                  `${Math.max(0, availableWidth)}px`,
                );
                elements.floating.style.setProperty(
                  "--mt-floating-ui-max-height",
                  `${Math.max(0, availableHeight)}px`,
                );
              }
            },
          }),
          ...(constrain ? arrowMiddleware : []),
          hide(),
        ],
      }).then(({ x, y, middlewareData, placement, strategy }) => {
        if (!floatingUiContent.value) {
          return;
        }

        const staticSide = {
          top: "bottom",
          right: "left",
          bottom: "top",
          left: "right",
        }[placement.split("-")[0]] as "top" | "right" | "bottom" | "left";

        if (props.showArrow && floatingUiArrow.value && middlewareData.arrow) {
          Object.assign(floatingUiArrow.value.style, {
            left: middlewareData.arrow.x != null ? `${middlewareData.arrow.x}px` : "",
            top: middlewareData.arrow.y != null ? `${middlewareData.arrow.y}px` : "",
            right: "",
            bottom: "",
            [staticSide]: "-2px",
          });
        }

        // A zero-area reference reports as hidden (all its overflow offsets are
        // 0), so exclude it: anchors may legitimately be size-less markers, and
        // in jsdom every element measures 0.
        const referenceRect = referenceEl.getBoundingClientRect();
        const referenceIsMeasurable = referenceRect.width > 0 && referenceRect.height > 0;

        // Set `position` inline (not just via CSS) so it always matches the
        // strategy the coordinates were computed for. Consumer classes are
        // copied onto this teleported element above, and a class carrying
        // `position: absolute` would otherwise make it interpret these
        // viewport coordinates as document coordinates — the popover then
        // drifts away on scroll. Inline style wins over any copied class.
        Object.assign(floatingUiContent.value.style, {
          position: strategy,
          left: `${x}px`,
          top: `${y}px`,
          // The content follows its reference on scroll; once the reference is
          // fully scrolled out of its clipping containers the content must not
          // stay visible (it would float over unrelated UI).
          visibility:
            referenceIsMeasurable && middlewareData.hide?.referenceHidden ? "hidden" : "visible",
        });

        // remove all staticSide classes
        ["top", "right", "bottom", "left"].forEach((side) => {
          floatingUiContent.value?.classList.remove(`mt-floating-ui--${side}`);
        });

        // add staticSide class
        floatingUiContent.value.classList.add(`mt-floating-ui--${staticSide}`);
      });
    },
    {
      // fixes endless compute loop in rare situations (e.g. data-table)
      layoutShift: false,
      ...props.autoUpdateOptions,
    },
  );

  document.addEventListener("transitionend", onAncestorTransitionEnd, true);
};

const removeFloatingUi = () => {
  // cleanup the floating ui listener
  if (cleanup) {
    cleanup();
  }

  document.removeEventListener("transitionend", onAncestorTransitionEnd, true);
};

const transformProperties = ["transform", "translate", "scale", "rotate"];

// While an ancestor transitions a transform (e.g. `.mt-modal` scaling in), the
// reference is displaced and that ancestor is the containing block of the fixed
// content. Both end with the transition, without anything `autoUpdate` observes,
// so position the content again once such a transition has finished.
const onAncestorTransitionEnd = (event: Event) => {
  const { target } = event;
  const content = floatingUiContent.value;
  const referenceEl = props.anchorElement ?? floatingUiTrigger.value;

  if (
    !(target instanceof Element) ||
    !content ||
    !transformProperties.includes((event as TransitionEvent).propertyName)
  ) {
    return;
  }

  const isAncestorOf = (element: Element | null) =>
    !!element && target !== element && target.contains(element);

  if (isAncestorOf(content) || isAncestorOf(referenceEl)) {
    removeFloatingUi();
    createFloatingUi();
  }
};

watch(
  () => props.isOpened,
  (isOpened) => {
    if (isOpened) {
      nextTick(() => {
        createFloatingUi();
      });
    } else {
      removeFloatingUi();
    }
  },
  { immediate: true },
);

watch(
  () => props.anchorElement,
  () => {
    if (props.isOpened) {
      removeFloatingUi();
      nextTick(() => {
        createFloatingUi();
      });
    }
  },
);

const onClickOutside = (event: Event) => {
  // emit close when click is not inside trigger, external reference, or content
  if (
    floatingUi.value?.contains(event.target as Node) ||
    props.anchorElement?.contains(event.target as Node)
  ) {
    return;
  }

  emit("close");
};

onBeforeUnmount(() => {
  removeFloatingUi();

  if (floatingUiContent?.value && originalParentContainer) {
    originalParentContainer?.removeChild(floatingUiContent?.value as HTMLElement);
  } else {
    floatingUiContent?.value?.remove();
  }
});
</script>

<style>
.mt-floating-ui {
  display: inline-block;
  position: relative;

  .mt-floating-ui__trigger {
    display: inline-block;
  }

  &.mt-floating-ui--detached {
    display: contents;
  }
}

.mt-floating-ui__content {
  position: fixed;
  top: 0;
  left: 0;
  z-index: 1070;

  &[data-show] {
    display: block;
  }

  /* A single grid cell that never exceeds the available space: with a minimum
     track size of 0 the slot root in it can be smaller than its content. */
  &[data-show].mt-floating-ui__content--constrained {
    display: grid;
    grid-template-rows: minmax(0, 1fr);
    grid-template-columns: minmax(0, 1fr);
    box-sizing: border-box;
    max-width: var(--mt-floating-ui-max-width, none);
    max-height: var(--mt-floating-ui-max-height, none);
  }

  /***
  * Arrow indicator
  */
  .mt-floating-ui__arrow {
    position: absolute;
    width: var(--scale-size-8);
    height: var(--scale-size-8);
    background: inherit;
    transform: rotate(45deg);
  }

  &.mt-floating-ui--top .mt-popover__content {
    transform-origin: top;
  }

  &.mt-floating-ui--right .mt-popover__content {
    transform-origin: right;
  }

  &.mt-floating-ui--bottom .mt-popover__content {
    transform-origin: bottom;
  }

  &.mt-floating-ui--left .mt-popover__content {
    transform-origin: left;
  }
}

/* Constrained content scrolls in the root element of the default slot, not in
   a wrapper around it: a wrapper would clip the box-shadow and the outline of
   that element. The maximum size keeps a root with a fixed size in the cell.
   `:where()` keeps the specificity at zero, so every declaration of the slotted
   element wins, e.g. its own `overflow-x: hidden`, or `overflow: hidden` when
   it scrolls in an inner area instead. */
:where(.mt-floating-ui__content--constrained) > :where(:not(.mt-floating-ui__arrow)) {
  max-width: 100%;
  max-height: 100%;
  overflow: auto;
}

.popoverTransition-enter-active,
.popoverTransition-leave-active {
  transition:
    transform 0.15s,
    opacity 0.15s;
}

.popoverTransition-enter-from,
.popoverTransition-leave-to {
  transform: scale3d(1, 0, 1);
  opacity: 0;
}
</style>
