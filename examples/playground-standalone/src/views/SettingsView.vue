<script setup lang="ts">
import { computed } from "vue";
import { useI18n } from "vue-i18n";
import { RouterView } from "vue-router";
import {
  MtContentHeader,
  MtNavigation,
  MtPage,
  MtPanel,
  type NavigationSection,
} from "@shopware-ag/meteor-component-library";
import { settingsSections } from "../data/settings";

const { t } = useI18n();

// Each section is a route of its own, which the page shows next to the navigation.
const navigation = computed<NavigationSection[]>(() => [
  {
    items: settingsSections.map(({ id, icon }) => ({
      id,
      label: t(`settings.sections.${id}`),
      icon,
      to: { name: "settings-section", params: { section: id } },
    })),
  },
]);
</script>

<template>
  <mt-page width="m">
    <template #panel-start>
      <mt-panel :label="t('settings.title')">
        <mt-navigation
          class="settings-navigation"
          :sections="navigation"
          :aria-label="t('settings.title')"
        />
      </mt-panel>
    </template>

    <div class="settings">
      <mt-content-header :heading="t('settings.title')" />

      <RouterView />
    </div>
  </mt-page>
</template>

<style scoped>
.settings-navigation {
  padding: var(--scale-size-16);
}

.settings {
  display: grid;
  gap: var(--scale-size-40);
}
</style>
