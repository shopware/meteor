<template>
  <div class="mt-navigation__section">
    <mt-text
      v-if="section.heading"
      :id="headingId"
      as="h3"
      class="mt-navigation__section-heading"
      size="xs"
      weight="regular"
      color="color-text-secondary-default"
    >
      {{ section.heading }}
    </mt-text>

    <ul class="mt-navigation__list" :aria-labelledby="section.heading ? headingId : undefined">
      <mt-navigation-item
        v-for="item in section.items"
        :key="itemKey(item)"
        :item="item"
        :depth="1"
        :branch-key="branchKey(sectionIndex, item)"
      />
    </ul>
  </div>
</template>

<script setup lang="ts">
import { useId } from "vue";
import MtText from "@/components/mt-text/mt-text.vue";
import MtNavigationItem from "./mt-navigation-item.vue";
import { branchKey, itemKey, type NavigationSection } from "./mt-navigation-context";

defineProps<{
  /** The heading and the items of the section. */
  section: NavigationSection;
  /** The position of the section, which is part of the keys of its items. */
  sectionIndex: number;
}>();

const headingId = `mt-navigation-section-heading-${useId()}`;
</script>

<style scoped>
.mt-navigation__section {
  display: flex;
  flex-direction: column;
}

.mt-navigation__section-heading {
  height: var(--scale-size-24);
  margin: 0 0 var(--scale-size-4);
  padding: 0 var(--scale-size-10);
  display: flex;
  align-items: center;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.mt-navigation__list {
  list-style: none;
  margin: 0;
  padding: 0;
}

.mt-navigation--horizontal .mt-navigation__section {
  flex-direction: row;
  align-items: center;
  gap: var(--scale-size-4);
}

.mt-navigation--horizontal .mt-navigation__section-heading {
  margin: 0;
}

.mt-navigation--horizontal .mt-navigation__list {
  display: flex;
  gap: var(--scale-size-4);
}
</style>
