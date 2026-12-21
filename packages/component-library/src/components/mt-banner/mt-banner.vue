<template>
  <div :class="classes" role="banner">
    <div v-if="!hideIcon || hasSlotContent($slots.customIcon)" class="mt-banner__icon-wrapper">
      <slot name="customIcon">
        <mt-icon
          size="var(--scale-size-14)"
          class="mt-banner__icon"
          :name="bannerIcon"
          decorative
        />
      </slot>
    </div>

    <div class="mt-banner__body" :class="bodyClasses">
      <mt-text v-if="title" as="h3" weight="semibold" size="xs" class="mt-banner__title">
        {{ title }}
      </mt-text>

      <div v-if="hasSlotContent($slots.default)" class="mt-banner__message">
        <slot />
      </div>
    </div>

    <div v-if="closable" class="mt-banner__close-wrapper">
      <mt-button
        size="small"
        variant="tertiary"
        class="mt-banner__close"
        :aria-label="t('close')"
        @click.prevent="$emit('close', bannerIndex)"
        square
      >
        <mt-icon name="regular-times-s" size="var(--scale-size-10)" />
      </mt-button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from "vue";
import MtIcon from "../mt-icon/mt-icon.vue";
import MtText from "@/components/mt-text/mt-text.vue";
import MtButton from "@/components/mt-button/mt-button.vue";
import { useFutureFlags } from "@/composables/useFutureFlags";
import { useI18n } from "vue-i18n";
import { resolveIconName } from "@/utils/icon";
import { hasSlotContent } from "@/utils/slot";

const { t } = useI18n({
  messages: {
    de: {
      close: "Schließen",
    },
    en: {
      close: "Close",
    },
  },
});

const props = withDefaults(
  defineProps<{
    variant?: "neutral" | "info" | "attention" | "critical" | "positive" | "inherited";
    title?: string;
    hideIcon?: boolean;
    closable?: boolean;
    bannerIndex?: string;
    /** Replaces the icon of the variant, always in the solid style, such as `cog`. */
    icon?: string;
  }>(),
  {
    variant: "neutral",
    hideIcon: false,
    closable: false,
  },
);

defineEmits<{
  close: [bannerIndex?: string];
}>();

const bannerIcon = computed(() => {
  if (props.icon) return resolveIconName(props.icon, "solid");

  const iconConfig = {
    neutral: "info-circle",
    info: "info-circle",
    attention: "exclamation-triangle",
    critical: "exclamation-circle",
    positive: "check-circle",
    inherited: "link",
  };

  return resolveIconName(iconConfig[props.variant] || "info-circle", "solid");
});

const future = useFutureFlags();

const classes = computed(() => [
  "mt-banner",
  `mt-banner--${props.variant}`,
  {
    "mt-banner--future-remove-default-margin": future.removeDefaultMargin,
    "mt-banner--future-full-width": future.bannerFullWidth,
    "mt-banner--icon": !props.hideIcon,
    "mt-banner--closable": props.closable,
    "mt-banner--title": !!props.title,
  },
]);

const bodyClasses = computed(() => ({
  "mt-banner__body--icon": !props.hideIcon,
  "mt-banner__body--closable": props.closable,
}));
</script>

<style scoped>
.mt-banner {
  border: 1px solid;
  padding: var(--scale-size-14);
  border-radius: var(--border-radius-xs);
  /* @TODO: Automatic centering behavior to be removed */
  margin: 0 auto var(--scale-size-20);
  display: flex;
  flex-direction: row;
  gap: var(--scale-size-10);
  --mt-banner-first-line-height: var(--font-line-height-xs);
}

.mt-banner--title {
  --mt-banner-first-line-height: var(--font-line-height-2xs);
}

.mt-banner--future-remove-default-margin {
  margin: 0;
}

/* As tall as the first line of text, so the icon and the close button are centered on that line */
.mt-banner__icon-wrapper,
.mt-banner__close-wrapper {
  display: flex;
  align-items: center;
  flex-shrink: 0;
  height: var(--mt-banner-first-line-height);
}

.mt-banner__icon {
  flex-shrink: 0;
}

.mt-banner--future-full-width {
  width: 100%;
}

.mt-banner .mt-banner__title {
  line-height: var(--font-line-height-2xs);
  margin-block-end: 0;
}

.mt-banner__body {
  font-family: var(--font-family-body);
  font-size: var(--font-size-xs);
  line-height: var(--font-line-height-xs);
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: var(--scale-size-2);
  flex: 1;
}

.mt-banner__message {
  color: var(--color-text-primary-default);
}

.mt-banner__close-wrapper {
  margin-inline-end: calc(var(--scale-size-6) * -1);
}

.mt-banner .mt-banner__close:hover {
  /* stylelint-disable-next-line meteor/prefer-background-token -- No token tints every variant, the text color does */
  background-color: color-mix(in srgb, currentColor 12%, transparent);
}

.mt-banner .mt-banner__close:active {
  /* stylelint-disable-next-line meteor/prefer-background-token -- No token tints every variant, the text color does */
  background-color: color-mix(in srgb, currentColor 20%, transparent);
}

.mt-banner--info {
  border-color: var(--color-border-brand-default);
  background-color: var(--color-background-brand-default);

  & :is(.mt-banner__icon) {
    color: var(--color-icon-brand-default);
  }
}

.mt-banner--attention {
  border-color: var(--color-border-attention-default);
  background-color: var(--color-background-attention-default);

  & :is(.mt-banner__icon) {
    color: var(--color-icon-attention-default);
  }
}

.mt-banner--critical {
  border-color: var(--color-border-critical-default);
  background-color: var(--color-background-critical-default);

  & :is(.mt-banner__icon) {
    color: var(--color-icon-critical-default);
  }
}

.mt-banner--positive {
  border-color: var(--color-border-positive-default);
  background-color: var(--color-background-positive-default);

  & :is(.mt-banner__icon) {
    color: var(--color-icon-positive-default);
  }
}

.mt-banner--inherited {
  border-color: var(--color-border-accent-default);
  background-color: var(--color-background-accent-default);

  & :is(.mt-banner__icon) {
    color: var(--color-icon-accent-default);
  }
}

.mt-banner--neutral {
  border-color: var(--color-border-primary-default);
  background-color: var(--color-background-secondary-default);

  & :is(.mt-banner__icon) {
    color: var(--color-icon-primary-default);
  }
}
</style>
