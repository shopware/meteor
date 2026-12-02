<script setup lang="ts">
import { nextTick, onMounted, useTemplateRef, watch } from "vue";
import { useI18n } from "vue-i18n";
import { RouterLink } from "vue-router";
import {
  MtButton,
  MtIcon,
  MtScrollArea,
  MtStatusDot,
  MtText,
  useApp,
} from "@shopware-ag/meteor-component-library";
import AgentPrompt from "./AgentPrompt.vue";
import { useAgentChat } from "../composables/useAgentChat";

const props = defineProps<{
  /** In the panel the chat fills its width, on the page it is a centered column with a greeting. */
  layout: "panel" | "page";
}>();

const { t } = useI18n();
const app = useApp();
const { messages, isThinking, send } = useAgentChat();

const scrollArea = useTemplateRef("scrollArea");
const prompt = useTemplateRef("prompt");

// Line widths in percent for the mocked answers, so they don't all look alike.
const MOCK_ANSWERS = [
  [92, 100, 64],
  [100, 88, 96, 48],
  [84, 100, 72],
];

function mockLines(id: number) {
  return MOCK_ANSWERS[id % MOCK_ANSWERS.length];
}

// Keeps the newest message in view, also when the chat opens with a conversation.
watch(
  [() => messages.value.length, isThinking],
  async () => {
    await nextTick();

    const viewport = scrollArea.value?.viewport;
    const isMotionReduced = matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    viewport?.scrollTo({
      top: viewport.scrollHeight,
      behavior: isMotionReduced ? "auto" : "smooth",
    });
  },
  { immediate: true },
);

// Typing continues where the conversation is: in the panel once it opens, on the page right away.
watch(
  () => props.layout === "panel" && app.isOpen("sidebar"),
  async (isOpen) => {
    if (!isOpen) return;

    await nextTick();
    prompt.value?.focus();
  },
);

onMounted(() => {
  if (props.layout === "page") prompt.value?.focus();
});
</script>

<template>
  <div
    class="agent-chat"
    :class="[
      `agent-chat--${layout}`,
      { 'agent-chat--empty': !messages.length },
    ]"
  >
    <div v-if="layout === 'panel'" class="agent-chat__actions">
      <mt-button
        :is="RouterLink"
        :to="{ name: 'agent' }"
        variant="tertiary"
        size="small"
        square
        :aria-label="t('agent.fullscreen')"
      >
        <template #iconFront>
          <mt-icon
            name="regular-expand-arrows-s"
            size="var(--scale-size-16)"
            decorative
          />
        </template>
      </mt-button>
    </div>

    <div v-if="!messages.length" class="agent-chat__start">
      <mt-text v-if="layout === 'page'" as="h1" size="xl" weight="semibold">
        {{ t("agent.greeting") }}
      </mt-text>
      <mt-text v-else size="xs" color="color-text-secondary-default">
        {{ t("agent.emptyHint") }}
      </mt-text>
    </div>

    <mt-scroll-area v-else ref="scrollArea" class="agent-chat__scroll-area">
      <ol
        class="agent-chat__messages"
        role="log"
        :aria-label="t('agent.title')"
      >
        <li
          v-for="message in messages"
          :key="message.id"
          class="agent-chat__message"
          :class="`agent-chat__message--${message.author}`"
        >
          <template v-if="message.author === 'user'">
            <span class="visually-hidden">{{ t("agent.user") }}</span>
            <mt-text size="xs">{{ message.text }}</mt-text>
          </template>

          <template v-else>
            <span class="visually-hidden">{{ t("agent.exampleAnswer") }}</span>
            <span
              v-for="(width, index) in mockLines(message.id)"
              :key="index"
              class="agent-chat__mock-line"
              :style="{ width: `${width}%` }"
            />
            <span class="agent-chat__mock-block" />
          </template>
        </li>

        <li v-if="isThinking" class="agent-chat__thinking">
          <mt-status-dot variant="info" size="s" pulse />
          <mt-text size="xs" color="color-text-secondary-default">
            {{ t("agent.thinking") }}
          </mt-text>
        </li>
      </ol>
    </mt-scroll-area>

    <AgentPrompt
      ref="prompt"
      class="agent-chat__prompt"
      :placeholder="
        messages.length ? t('agent.placeholder') : t('agent.barPlaceholder')
      "
      @submit="send"
    />
  </div>
</template>

<style scoped>
.agent-chat {
  display: flex;
  flex: 1;
  flex-direction: column;
  box-sizing: border-box;
  height: 100%;
  min-height: 0;
  padding: var(--scale-size-16);
  padding-block-start: 0;
}

.agent-chat--page {
  width: 100%;
  max-width: 44rem;
  margin-inline: auto;
}

/* Without a conversation, the page shows the greeting and the prompt together in its middle. */
.agent-chat--page.agent-chat--empty {
  gap: var(--scale-size-24);
  justify-content: center;
  padding-block-start: var(--scale-size-16);
}

.agent-chat--page .agent-chat__start {
  text-align: center;
}

.agent-chat__actions {
  display: flex;
  flex: none;
  justify-content: flex-end;
  padding-block-start: var(--scale-size-8);
}

.agent-chat--panel .agent-chat__start {
  display: grid;
  flex: 1;
  place-items: center;
  text-align: center;
}

/* mt-scroll-area hides the scrollbar and fades the messages out at the edges they overflow. */
.agent-chat__scroll-area {
  flex: 1;
  min-height: 0;
}

.agent-chat__messages {
  display: flex;
  flex-direction: column;
  gap: var(--scale-size-24);
  margin: 0;
  padding: var(--scale-size-16) 0;
  list-style: none;
}

.agent-chat__message {
  animation: agent-chat-enter 200ms ease-out;
}

.agent-chat__message--user {
  align-self: flex-end;
  max-width: 85%;
  padding: var(--scale-size-8) var(--scale-size-12);
  overflow-wrap: anywhere;
  background-color: var(--color-background-tertiary-default);
  border-radius: var(--border-radius-l);
}

.agent-chat__message--assistant {
  display: grid;
  gap: var(--scale-size-10);
}

.agent-chat__mock-line,
.agent-chat__mock-block {
  background-color: var(--color-background-tertiary-default);
  border-radius: var(--border-radius-xs);
}

.agent-chat__mock-line {
  height: var(--scale-size-12);
}

.agent-chat__mock-block {
  height: var(--scale-size-96);
  margin-block-start: var(--scale-size-6);
  border-radius: var(--border-radius-m);
}

.agent-chat__thinking {
  display: flex;
  align-items: center;
  gap: var(--scale-size-8);
  animation: agent-chat-enter 200ms ease-out;
}

.agent-chat__prompt {
  flex: none;
}

@keyframes agent-chat-enter {
  from {
    opacity: 0;
    transform: translateY(var(--scale-size-4));
  }
}

@media (prefers-reduced-motion: reduce) {
  .agent-chat__message,
  .agent-chat__thinking {
    animation: none;
  }
}
</style>
