<template>
  <mt-tooltip
    :key="String(hasLabel)"
    :content="text"
    :placement="placement"
    :max-width="width"
    :delay-duration-in-ms="showDelay"
    :hide-delay-duration-in-ms="hideDelay"
  >
    <template #default="tooltipProps">
      <span
        v-if="hasLabel"
        ref="triggerRef"
        role="button"
        tabindex="0"
        v-bind="triggerProps(tooltipProps)"
        class="mt-help-text mt-help-text--text"
        >{{ trimmedLabel }}</span
      >
      <button
        v-else
        ref="triggerRef"
        type="button"
        :aria-label="t('help')"
        v-bind="triggerProps(tooltipProps)"
        class="mt-help-text mt-help-text--icon"
      >
        <mt-icon
          aria-hidden="true"
          data-testid="mt-help-text__icon"
          name="solid-question-circle-s"
        />
      </button>
    </template>
  </mt-tooltip>
</template>

<script setup lang="ts">
import { computed, mergeProps, ref, useAttrs } from "vue";
import { useEventListener } from "@vueuse/core";
import { useI18n } from "vue-i18n";
import MtIcon from "../mt-icon/mt-icon.vue";
import MtTooltip, { type Placement } from "@/components/mt-tooltip/mt-tooltip.vue";

defineOptions({ inheritAttrs: false });

const { t } = useI18n({
  messages: {
    de: {
      help: "Hilfe",
    },
    en: {
      help: "Help",
    },
  },
});

const attrs = useAttrs();

const props = withDefaults(
  defineProps<{
    /**
     * The help content shown in the tooltip.
     */
    text: string;
    /**
     * Shows this text with a dotted underline as the trigger instead of the help icon.
     */
    label?: string;
    /**
     * The maximum width of the tooltip in pixels. Defaults to 240.
     */
    width?: number;
    /**
     * The time in milliseconds before the tooltip opens on hover.
     */
    showDelay?: number;
    /**
     * The time in milliseconds before the tooltip closes after the pointer leaves.
     */
    hideDelay?: number;
    /**
     * The side of the trigger the tooltip opens on. Defaults to `top`.
     */
    placement?: Placement;
  }>(),
  {
    showDelay: 0,
    hideDelay: 150,
  },
);

const trimmedLabel = computed(() => props.label?.trim());
const hasLabel = computed(() => !!trimmedLabel.value);

const triggerRef = ref<HTMLElement | null>(null);

let closeTooltip = () => {};

// iOS keeps the focus and the hover on the trigger when a tap lands on content without a click listener
useEventListener(
  "pointerdown",
  (event) => {
    if (event.pointerType === "mouse" || !triggerRef.value?.matches(":focus")) return;

    const target = event.target as Element;
    if (triggerRef.value.contains(target) || target.closest('[role="tooltip"]')) return;

    closeTooltip();
  },
  { capture: true, passive: true },
);

function triggerProps<
  T extends {
    onFocus: () => void;
    onKeydown: (event: KeyboardEvent) => void;
    onMouseleave: () => void;
    "aria-describedby": string;
  },
>(tooltipProps: T) {
  closeTooltip = () => {
    // A tap also hovers the trigger, and the tooltip stays open while the trigger is hovered
    tooltipProps.onMouseleave();
    triggerRef.value?.blur();
  };

  function open(event: Event) {
    const trigger = event.currentTarget as HTMLElement;

    // Inside a <label>, a click on the span would also activate the labelled control
    if (hasLabel.value) event.preventDefault();

    // Safari does not focus a button on click, and the tooltip only stays open while its trigger has focus
    trigger.focus();
    if (trigger.matches(":focus")) tooltipProps.onFocus();
  }

  const describedBy = [tooltipProps["aria-describedby"], attrs["aria-describedby"]]
    .filter(Boolean)
    .join(" ");

  return mergeProps(
    {
      ...tooltipProps,
      onMousedown: undefined,
      onMouseup: undefined,
      onClick: open,
      onKeydown: (event: KeyboardEvent) => {
        if (event.key === "Escape") {
          tooltipProps.onKeydown(event);
          return;
        }

        const isActivationKey = event.key === "Enter" || event.key === " ";
        if (!hasLabel.value || !isActivationKey) return;
        if (event.ctrlKey || event.metaKey || event.altKey) return;

        // The span has no native activation, so it clicks itself like a button would
        event.preventDefault();
        if (!event.repeat) (event.currentTarget as HTMLElement).click();
      },
    },
    attrs,
    { "aria-describedby": describedBy },
  );
}
</script>

<style scoped>
.mt-help-text--icon {
  color: var(--color-icon-brand-default);
  display: inline-flex;
  align-items: center;
  height: var(--scale-size-16);
  width: var(--scale-size-16);
  justify-content: center;
  position: relative;
  border-radius: var(--border-radius-round);

  &:focus-visible {
    outline-offset: 0.25rem;
    outline: 2px solid var(--color-border-brand-default);
  }

  &:where(:hover, :focus-visible) {
    color: var(--color-icon-brand-hover);
  }
}

.mt-help-text--icon::after {
  content: "";
  display: block;
  position: absolute;
  inset: 0;
  scale: 0.9;
  background-color: var(--color-static-white);
  z-index: -1;
  border-radius: var(--border-radius-round);
}

.mt-help-text--text {
  text-decoration-line: underline;
  text-decoration-style: dotted;
  text-decoration-thickness: 0.075em;
  text-underline-offset: 0.15em;
  cursor: help;

  &:focus-visible {
    outline-offset: 2px;
    outline: 2px solid var(--color-border-brand-default);
    border-radius: var(--border-radius-xs);
  }
}
</style>
