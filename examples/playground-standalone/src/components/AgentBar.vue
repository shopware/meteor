<script setup lang="ts">
import { computed } from "vue";
import { useI18n } from "vue-i18n";
import { useRoute } from "vue-router";
import { useApp } from "@shopware-ag/meteor-component-library";
import AgentPrompt from "./AgentPrompt.vue";
import { useAgentChat } from "../composables/useAgentChat";

const { t } = useI18n();
const route = useRoute();
const app = useApp();
const { send } = useAgentChat();

// The bar leads to the chat panel, so it leaves once the panel is open or the page has none.
const isShown = computed(
  () => route.meta.mtAppRegions?.sidebar !== false && !app.isOpen("sidebar"),
);

function onSubmit(text: string) {
  send(text);
  app.open("sidebar");
}
</script>

<template>
  <!-- Sticks to the bottom of the content area without taking space in it. -->
  <div class="agent-bar">
    <Transition name="agent-bar">
      <div v-if="isShown" class="agent-bar__prompt">
        <AgentPrompt
          floating
          :placeholder="t('agent.barPlaceholder')"
          @submit="onSubmit"
        />
      </div>
    </Transition>
  </div>
</template>

<style scoped>
.agent-bar {
  position: sticky;
  z-index: 1;
  inset-block-end: 0;
  height: 0;
}

.agent-bar__prompt {
  position: absolute;
  inset-block-end: var(--scale-size-24);
  inset-inline: 0;
  width: min(100% - var(--scale-size-32), 35rem);
  margin-inline: auto;
}

/* Leaves while the panel slides in, with the panel's easing, and faster than it comes back. */
.agent-bar-enter-active {
  transition:
    opacity 200ms cubic-bezier(0.3, 0, 0, 1),
    transform 200ms cubic-bezier(0.3, 0, 0, 1);
}

.agent-bar-leave-active {
  transition:
    opacity 150ms cubic-bezier(0.3, 0, 0, 1),
    transform 150ms cubic-bezier(0.3, 0, 0, 1);
}

.agent-bar-enter-from,
.agent-bar-leave-to {
  opacity: 0;
  transform: translateY(var(--scale-size-8)) scale(0.98);
}

@media (prefers-reduced-motion: reduce) {
  .agent-bar-enter-active,
  .agent-bar-leave-active {
    transition: none;
  }
}
</style>
