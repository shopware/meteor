<script setup lang="ts">
import { nextTick, ref, useTemplateRef, watch } from "vue";
import { useI18n } from "vue-i18n";
import { MtButton, MtIcon } from "@shopware-ag/meteor-component-library";

defineProps<{
  placeholder: string;
  /** Lifts the prompt off the page with a shadow, for the bar that floats over the content. */
  floating?: boolean;
}>();

const emit = defineEmits<{
  (e: "submit", text: string): void;
}>();

const { t } = useI18n();

const draft = ref("");
const textarea = useTemplateRef("textarea");

function submit() {
  const text = draft.value.trim();
  if (!text) return;

  draft.value = "";
  emit("submit", text);
}

function onEnter(event: KeyboardEvent) {
  // Enter confirms a composed character first, e.g. with a Japanese keyboard
  if (event.isComposing) return;

  event.preventDefault();
  submit();
}

function focus() {
  textarea.value?.focus();
}

// Grows with the text. The stylesheet caps the height, from where the text scrolls.
watch(draft, async () => {
  await nextTick();
  if (!textarea.value) return;

  textarea.value.style.height = "auto";
  textarea.value.style.height = `${textarea.value.scrollHeight}px`;
});

defineExpose({ focus });
</script>

<template>
  <form
    class="agent-prompt"
    :class="{ 'agent-prompt--floating': floating }"
    @submit.prevent="submit"
  >
    <textarea
      ref="textarea"
      v-model="draft"
      class="agent-prompt__input"
      rows="1"
      :placeholder="placeholder"
      :aria-label="t('agent.message')"
      @keydown.enter.exact="onEnter"
    />

    <mt-button
      class="agent-prompt__send"
      type="submit"
      variant="primary"
      size="small"
      square
      :disabled="!draft.trim()"
      :aria-label="t('agent.send')"
    >
      <template #iconFront>
        <mt-icon
          name="solid-paper-plane"
          size="var(--scale-size-14)"
          decorative
        />
      </template>
    </mt-button>
  </form>
</template>

<style scoped>
.agent-prompt {
  display: flex;
  align-items: flex-end;
  gap: var(--scale-size-4);
  padding: var(--scale-size-8);
  background-color: var(--color-background-tertiary-default);
  border-radius: var(--border-radius-l);
}

.agent-prompt:has(.agent-prompt__input:focus-visible) {
  outline: var(--scale-size-2) solid var(--color-border-brand-default);
  outline-offset: var(--scale-size-2);
}

/* The edge is part of the shadow, so the prompt has no border of its own. */
.agent-prompt--floating {
  background-color: var(--color-elevation-surface-overlay);
  border-radius: var(--border-radius-m);
  box-shadow:
    0 0 0 1px var(--color-border-secondary-default),
    0 2px 4px var(--color-elevation-shadow-default),
    0 12px 32px var(--color-elevation-shadow-default);
}

/* One line is as high as the send button, so the prompt keeps its height when the text starts. */
.agent-prompt__input {
  flex: 1;
  min-width: 0;
  max-height: calc(6 * var(--font-line-height-xs) + var(--scale-size-10));
  padding-block: calc(
    (var(--scale-size-32) - var(--font-line-height-xs)) / 2
  );
  padding-inline: var(--scale-size-8);
  overflow-y: auto;
  color: var(--color-text-primary-default);
  font-family: var(--font-family-body);
  font-size: var(--font-size-xs);
  line-height: var(--font-line-height-xs);
  background: transparent;
  border: 0;
  outline: 0;
  resize: none;
}

.agent-prompt__input::placeholder {
  color: var(--color-text-secondary-default);
}

.agent-prompt__send {
  flex-shrink: 0;
}
</style>
