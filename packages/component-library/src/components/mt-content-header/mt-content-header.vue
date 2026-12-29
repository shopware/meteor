<template>
  <div class="mt-content-header">
    <div class="mt-content-header__top">
      <mt-text
        ref="headingText"
        as="h2"
        size="xl"
        weight="semibold"
        class="mt-content-header__heading"
      >
        {{ heading }}
      </mt-text>

      <div v-if="hasSlotContent(slots.actions)" class="mt-content-header__actions">
        <slot name="actions" />
      </div>
    </div>

    <div v-if="hasSlotContent(slots.default)" class="mt-content-header__info">
      <slot />
    </div>
  </div>
</template>

<script setup lang="ts">
import { inject, onBeforeUnmount, onMounted, useTemplateRef } from "vue";
import MtText from "@/components/mt-text/mt-text.vue";
import { pageContextKey } from "@/components/mt-page/_internal/mt-page-context";
import { hasSlotContent } from "@/utils/slot";

/**
 * The heading of what a page shows, at the top of its content, with actions at its end and a row of
 * additional information below. Inside `mt-page`, the page header's breadcrumb hides its current
 * crumb while this heading is on screen.
 *
 * @experimental The API may still change in a future release.
 */
defineProps<{
  /** The text of the heading, such as the name of the product the page shows. */
  heading: string;
}>();

const slots = defineSlots<{
  /** Buttons at the end of the heading. */
  actions?: () => unknown;
  /** Additional information in a full-width row below the heading. */
  default?: () => unknown;
}>();

const page = inject(pageContextKey, null);
const headingText = useTemplateRef<InstanceType<typeof MtText>>("headingText");
let unregisterHeading: (() => void) | undefined;

onMounted(() => {
  const element: unknown = headingText.value?.$el;
  if (element instanceof HTMLElement) unregisterHeading = page?.registerHeading(element);
});

onBeforeUnmount(() => unregisterHeading?.());
</script>

<style scoped>
.mt-content-header {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: var(--scale-size-16);
  width: 100%;
}

.mt-content-header__top {
  display: flex;
  flex-wrap: wrap;
  align-items: flex-start;
  gap: var(--scale-size-16);
}

.mt-content-header__heading {
  flex: 1 1 var(--scale-size-256);
  min-width: 0;
  margin: 0;
  overflow-wrap: anywhere;
}

.mt-content-header__actions {
  display: flex;
  flex: none;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--scale-size-8);
  margin-inline-start: auto;
}
</style>
