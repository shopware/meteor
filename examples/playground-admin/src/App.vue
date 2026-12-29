<script setup lang="ts">
import { useI18n } from "vue-i18n";
import { RouterView } from "vue-router";
import { MtApp, MtPanel } from "@shopware-ag/meteor-component-library";
import AppNav from "./components/AppNav.vue";
import AppSidebar from "./components/AppSidebar.vue";
import { useLayoutSettings } from "./composables/useLayoutSettings";

const { t } = useI18n();
const layout = useLayoutSettings();
</script>

<template>
  <mt-app show-loading-bar>
    <template #navigation>
      <mt-panel
        :label="t('nav.label')"
        :closable="layout.navigationClosable"
        resizable
      >
        <AppNav />
      </mt-panel>
    </template>

    <RouterView />

    <template #sidebar>
      <mt-panel
        :label="t('sidebar.label')"
        icon="regular-shopware-copilot"
        :closable="layout.sidebarClosable"
        resizable
        :max-width="560"
      >
        <AppSidebar />
      </mt-panel>
    </template>
  </mt-app>
</template>
