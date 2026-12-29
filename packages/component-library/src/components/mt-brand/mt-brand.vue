<template>
  <div class="mt-brand">
    <slot name="logo">
      <div class="mt-brand__logo" :class="`mt-brand__logo--${appearance}`">
        <mt-icon :name="productLogos[variant].icon" :size="productLogos[variant].size" decorative />
      </div>
    </slot>

    <div class="mt-brand__text" :class="{ 'visually-hidden': compact }">
      <mt-text as="div" size="xs" weight="semibold" class="mt-brand__heading">
        {{ heading }}
      </mt-text>
      <mt-text v-if="subheading" as="div" size="2xs" class="mt-brand__subheading">
        {{ subheading }}
      </mt-text>
    </div>
  </div>
</template>

<script setup lang="ts">
import MtIcon from "@/components/mt-icon/mt-icon.vue";
import MtText from "@/components/mt-text/mt-text.vue";

/**
 * A logo with a heading and an optional subheading, for example the name of the shop at the start of
 * `mt-app-sidebar`.
 *
 * @experimental The API may still change in a future release.
 */
withDefaults(
  defineProps<{
    /**
     * Name next to the logo, for example the name of the shop. Cut off with an ellipsis when too long.
     */
    heading: string;
    /** Second line below the heading, for example the name of the product. */
    subheading?: string;
    /**
     * The Shopware product whose logo is shown.
     */
    variant?: "shopware" | "copilot" | "intelligence" | "nexus" | "payments";
    /**
     * How much the logo stands out: `primary` shows a white mark on a brand box, `secondary` a brand
     * mark on a white box, for dark backgrounds.
     */
    appearance?: "primary" | "secondary";
    /** Shows only the logo. The heading and the subheading stay available to assistive technology. */
    compact?: boolean;
  }>(),
  {
    subheading: undefined,
    variant: "shopware",
    appearance: "primary",
    compact: false,
  },
);

defineSlots<{
  /** A logo next to the heading. It replaces the whole default logo, including its box. */
  logo?: () => unknown;
}>();

// The sizes are the share of the box that each mark takes in the logos of the products.
const productLogos = {
  shopware: { icon: "solid-shopware", size: "60%" },
  copilot: { icon: "solid-shopware-copilot", size: "53%" },
  intelligence: { icon: "solid-shopware-intelligence", size: "60%" },
  nexus: { icon: "solid-shopware-nexus", size: "60%" },
  payments: { icon: "solid-shopware-payments", size: "68%" },
} as const;
</script>

<style scoped>
.mt-brand {
  display: flex;
  align-items: center;
  gap: var(--scale-size-8);
  min-width: 0;
}

.mt-brand__logo {
  display: flex;
  flex-shrink: 0;
  align-items: center;
  justify-content: center;
  width: var(--scale-size-36);
  height: var(--scale-size-36);
  border-radius: var(--border-radius-m);
}

.mt-brand__logo--primary {
  color: var(--color-static-white);
  background: var(--color-icon-brand-default);
}

.mt-brand__logo--secondary {
  color: var(--color-icon-brand-default);
  background: var(--color-static-white);
}

.mt-brand__text {
  display: flex;
  flex: 1 1 auto;
  flex-direction: column;
  justify-content: center;
  min-width: 0;
  margin-block-start: calc(-1 * var(--scale-size-1));
}

.mt-brand__heading,
.mt-brand__subheading {
  overflow: hidden;
  white-space: nowrap;
  text-overflow: ellipsis;
  /* stylelint-disable-next-line meteor/prefer-font-token -- With the line heights of the tokens, the two lines are higher than the logo. */
  line-height: 1.4;
}
</style>
