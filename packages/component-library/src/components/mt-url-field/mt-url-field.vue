<template>
  <div
    :class="[
      'mt-url-field',
      {
        'mt-url-field--future-remove-default-margin': futureFlags.removeDefaultMargin,
      },
    ]"
  >
    <mt-field-label
      v-if="!!label"
      :for="id"
      :style="{ marginBottom: 'var(--scale-size-2)', gridArea: 'label' }"
      :has-error="!!error"
      :required="required"
      :inheritance="!isInheritanceField ? 'none' : isInherited ? 'linked' : 'unlinked'"
      @update:inheritance="
        if (isInherited) {
          $emit('inheritance-remove');
        } else {
          $emit('inheritance-restore');
        }
      "
    >
      {{ label }}
    </mt-field-label>

    <mt-help-text v-if="!!helpText" :text="helpText" :style="{ gridArea: 'help-text' }" />

    <div
      :class="[
        'mt-url-field__block',
        `mt-url-field__block--size-${size}`,
        {
          'mt-url-field__block--error': !!error,
        },
      ]"
    >
      <button
        type="button"
        class="mt-url-field__protocol-toggle"
        :disabled="disabled || isInherited"
        :data-size="size"
        @click="
          () => {
            sslActive = !sslActive;
            typedValue = null;
            modelValue = url;
          }
        "
      >
        <mt-icon
          :name="sslActive ? 'solid-lock' : 'solid-lock-open'"
          :color="
            sslActive ? 'var(--color-icon-positive-default)' : 'var(--color-icon-primary-default)'
          "
          size="var(--scale-size-12)"
          aria-hidden="true"
        />
        <span>{{ urlPrefix }}</span>
      </button>

      <input
        :id="id"
        :value="displayValue"
        type="url"
        :placeholder="placeholder"
        :name="name"
        :autocomplete="autocomplete"
        :required="required"
        :disabled="disabled || isInherited"
        class="mt-url-field__input"
        @input="onInput"
        @blur="typedValue = null"
        @change.stop="onChange"
      />

      <mt-tooltip v-if="copyable" :content="t('copyTooltip')">
        <template #default="params">
          <button
            type="button"
            v-bind="params"
            class="mt-url-field__copy-button"
            :aria-label="
              copied ? t('copyButtonDescriptionValueCopied') : t('copyButtonDescription')
            "
            @click="
              () => {
                if (!currentValue) return;
                copy(currentValue);
              }
            "
          >
            <mt-icon
              :name="copied ? 'regular-checkmark' : 'regular-copy'"
              size="var(--scale-size-18)"
              color="var(--color-icon-primary-default)"
            />
          </button>
        </template>
      </mt-tooltip>

      <div v-if="$slots.suffix" class="mt-url-field__affix mt-url-field__affix--suffix">
        <slot name="suffix" />
      </div>
    </div>

    <mt-field-error :error="error" :style="{ gridArea: 'error' }" />

    <div v-if="showFieldHint()" class="mt-url-field__hint">
      <mt-field-hint :hide-icon="!!$slots.hint">
        <slot name="hint">{{ hint }}</slot>
      </mt-field-hint>
    </div>
  </div>
</template>

<script setup lang="ts">
import { useId, computed, watch, ref, useSlots } from "vue";
import MtIcon from "../mt-icon/mt-icon.vue";
import MtFieldLabel from "../_internal/mt-field-label/mt-field-label.vue";
import MtHelpText from "../mt-help-text/mt-help-text.vue";
import MtFieldError from "../_internal/mt-field-error/mt-field-error.vue";
import type { FieldError } from "../_internal/mt-field-error/field-error";
import MtFieldHint from "../_internal/mt-field-hint/mt-field-hint.vue";
import MtTooltip from "../mt-tooltip/mt-tooltip.vue";
import { useClipboard } from "@vueuse/core";
import { useI18n } from "vue-i18n";
import { useFutureFlags } from "@/composables/useFutureFlags";

const futureFlags = useFutureFlags();

const URL_REGEX = {
  PROTOCOL: /([a-zA-Z0-9]+:\/\/)+/,
  PROTOCOL_HTTP: /^https?:\/\//,
  LEADING_PROTOCOL: /^\s*[a-zA-Z0-9]+:\/\//,
  SSL: /^\s*https:\/\//,
  TRAILING_SLASH: /\/+$/,
} as const;

const emit = defineEmits<{
  change: [value: string];
  "inheritance-remove": [];
  "inheritance-restore": [];
}>();

defineSlots<{
  suffix?(): void;
  hint?(): void;
}>();

const modelValue = defineModel<string>({
  type: String,
});

const props = withDefaults(
  defineProps<{
    omitUrlHash?: boolean;
    omitUrlSearch?: boolean;
    copyable?: boolean;
    /**
     * An error in your business logic related to this field.
     *
     * For example: {"code": 500, "detail": "Error while saving"}
     */
    error?: FieldError | null;
    label?: string;
    required?: boolean;
    isInheritanceField?: boolean;
    isInherited?: boolean;
    helpText?: string;
    disabled?: boolean;
    placeholder?: string;
    name?: string;
    autocomplete?: string;
    size?: "small" | "default";
    /**
     * Optional caption below the field. The `#hint` slot takes precedence when provided.
     */
    hint?: string | null;
  }>(),
  {
    size: "default",
    autocomplete: undefined,
  },
);

const id = useId();

const slots = useSlots();

const showFieldHint = () =>
  !!slots.hint || (props.hint != null && String(props.hint).trim() !== "");

const currentValue = ref(modelValue.value);
// The text exactly as the user typed it. While it is set, the input shows it instead of the
// normalized value, so the URL parser cannot rewrite a host or port that is still being typed.
const typedValue = ref<string | null>(null);
const sslActive = ref(true);

const displayValue = computed(() => typedValue.value ?? safeDecodeURI(currentValue.value || ""));

const urlPrefix = computed(() => {
  return sslActive.value ? "https://" : "http://";
});

const url = computed(() => {
  const trimmedValue = currentValue.value?.trim();
  if (!trimmedValue) return "";

  return `${urlPrefix.value}${trimmedValue}`;
});

watch(
  () => modelValue.value,
  (newValue) => {
    // A value set from outside replaces whatever the user is typing. Values the field emitted
    // itself match `url`, so the typed text stays in the input until it loses focus.
    if ((newValue || "") !== url.value) typedValue.value = null;

    const result = checkInput(modelValue.value || "");

    currentValue.value = result;
  },
  { immediate: true },
);

watch(
  () => props.disabled || props.isInherited,
  (isLocked) => {
    // A focused input that gets disabled does not fire a blur event, so the typed text is
    // dropped here instead.
    if (isLocked) typedValue.value = null;
  },
);

function onInput(event: Event) {
  const input = event.target as HTMLInputElement;

  currentValue.value = checkInput(input.value);

  // Two kinds of input show the normalized value right away instead of the typed text: a value
  // that starts with a protocol, because the protocol belongs to the toggle button, and a value
  // that arrives while the input has no focus (autofill), because no blur will clear it later.
  const keepTypedText = !URL_REGEX.LEADING_PROTOCOL.test(input.value) && hasFocus(input);
  typedValue.value = keepTypedText ? input.value : null;

  // Nothing re-renders when the normalized value did not change (pasting the URL the field
  // already holds), so the input is brought in line by hand.
  if (input.value !== displayValue.value) input.value = displayValue.value;

  modelValue.value = url.value;
}

function onChange() {
  emit("change", safeDecodeURI(currentValue.value || ""));

  // The value is committed (Enter or leaving the field), so the input shows the normalized value.
  typedValue.value = null;
}

function hasFocus(element: HTMLElement) {
  return (element.getRootNode() as Document | ShadowRoot).activeElement === element;
}

function safeDecodeURI(value: string) {
  // A lone `%` (`example.com/100%`) is not valid percent-encoding and makes `decodeURI` throw.
  try {
    return decodeURI(value);
  } catch {
    return value;
  }
}

function checkInput(inputValue: string) {
  if (!inputValue.length) return "";

  if (inputValue.match(URL_REGEX.PROTOCOL_HTTP)) {
    sslActive.value = !!inputValue.match(URL_REGEX.SSL);
  }

  // Fall back to the raw input (minus protocol) when the value is mid-typing and not yet a
  // valid URL (e.g. an unclosed IPv6 literal like `[2001:db8::`). Without this, every
  // intermediate keystroke throws and the input goes out of sync with what the user typed.
  // We strip the protocol so the watcher round-trip (`X` → model `https://X` → display)
  // does not re-introduce the prefix into the visible input.
  return transformURL(inputValue) ?? inputValue.replace(URL_REGEX.PROTOCOL, "");
}

function transformURL(value: string) {
  let url: URL;
  try {
    url = new URL(value.match(URL_REGEX.PROTOCOL) ? value : `${urlPrefix.value}${value}`);
  } catch {
    return null;
  }

  if (props.omitUrlSearch) url.search = "";
  if (props.omitUrlHash) url.hash = "";

  // when a hash or search query is provided we want to allow trailing slash, eg a vue route `admin#/`
  const removeTrailingSlash = url.hash === "" && url.search === "" ? URL_REGEX.TRAILING_SLASH : "";

  // The native URL parser rewrites numeric hosts as IPv4 (`192` → `0.0.0.192`) and normalizes
  // IPv6 literals (case-lowering, zero compression), which mangles user input as they type.
  // Preserve the raw host the user typed when it is an IPv4-like or IPv6-bracketed literal.
  const rawHost =
    value.replace(URL_REGEX.PROTOCOL, "").match(/^(\[[^\]]*\][^/?#]*|[^/?#]*)/)?.[1] ?? "";
  const isIpLike = /^[\d.]+$/.test(rawHost) || /^\[[^\]]*\](?::\d+)?$/.test(rawHost);
  const userHost = isIpLike && rawHost !== url.host ? rawHost : url.host;

  // build URL via native URL.toString() function instead by hand @see NEXT-15747
  return url
    .toString()
    .replace(URL_REGEX.PROTOCOL, "")
    .replace(removeTrailingSlash, "")
    .replace(url.host, decodeURI(userHost));
}

const { copy, copied } = useClipboard();

const { t } = useI18n({
  messages: {
    de: {
      copyTooltip: "URL in Zwischenablage kopieren",
      copyButtonDescription: "URL in Zwischenablage kopieren",
      copyButtonDescriptionValueCopied: "URL in Zwischenablage kopiert",
    },
    en: {
      copyTooltip: "Copy URL to clipboard",
      copyButtonDescription: "Copy URL to clipboard",
      copyButtonDescriptionValueCopied: "Copied URL to clipboard",
    },
  },
});
</script>

<style scoped>
.mt-url-field {
  display: grid;
  grid-template-columns: 1fr auto;
  grid-template-areas:
    "label help-text"
    "input input"
    "error error"
    "hint hint";
  margin-bottom: var(--scale-size-32);
}

.mt-url-field--future-remove-default-margin {
  margin-bottom: 0;
}

.mt-url-field__block {
  grid-area: input;
  display: flex;
  align-items: center;
  /* stylelint-disable-next-line meteor/prefer-sizing-token -- A trick, so the input can take 100% of its parent */
  height: 1px;
  border: 1px solid var(--color-border-primary-default);
  border-radius: var(--border-radius-xs);
  background: var(--color-background-primary-default);

  &:has(input:disabled) {
    cursor: not-allowed;
  }

  &:has(.mt-url-field__input:focus-visible) {
    outline: var(--scale-size-2) solid var(--color-border-brand-default);
    outline-offset: var(--scale-size-2);
  }

  &:has(.mt-url-field__input:disabled) {
    background: var(--color-background-tertiary-default);
  }
}

.mt-url-field__block--size-default {
  min-height: var(--scale-size-48);
}

.mt-url-field__block--size-small {
  min-height: var(--scale-size-32);
}

.mt-url-field__block--error {
  border-color: var(--color-border-critical-default);
  background: var(--color-background-critical-default);
}

.mt-url-field__input {
  all: unset;

  height: 100%;
  width: 100%;
  color: var(--color-text-primary-default);
  padding-inline: var(--scale-size-8) var(--scale-size-16);
  font-size: var(--font-size-xs);
  line-height: var(--line-height-xs);

  &::placeholder {
    color: var(--color-text-secondary-default);
  }
}

.mt-url-field__affix {
  display: grid;
  place-items: center;
  height: 100%;
  background: var(--color-interaction-secondary-default);
  color: var(--color-text-primary-default);
  font-weight: var(--font-weight-medium);
  padding-inline: var(--scale-size-12);
}

.mt-url-field__affix--disabled {
  background: var(--color-interaction-secondary-disabled);
}

.mt-url-field__affix--prefix {
  border-top-left-radius: var(--border-radius-xs);
  border-bottom-left-radius: var(--border-radius-xs);
  border-right: 1px solid var(--color-border-primary-default);
  font-size: var(--font-size-xs);
  line-height: var(--font-line-height-xs);
}

.mt-url-field__affix--suffix {
  border-top-right-radius: var(--border-radius-xs);
  border-bottom-right-radius: var(--border-radius-xs);
  border-left: 1px solid var(--color-border-primary-default);
  font-size: var(--font-size-2xs);
  line-height: var(--font-line-height-2xs);
}

.mt-url-field__protocol-toggle {
  display: flex;
  align-items: center;
  gap: var(--scale-size-2);
  padding-inline: var(--scale-size-8);
  border-radius: var(--border-radius-button);
  transition: background-color 0.15s ease-out;
  font-size: var(--font-size-xs);
  font-weight: var(--font-weight-medium);
  line-height: var(--font-line-height-xs);
  color: var(--color-text-primary-default);
  background-color: var(--color-interaction-secondary-default);
  border: 1px solid var(--color-border-primary-default);

  &[data-size="small"] {
    height: var(--scale-size-24);
    margin-inline-start: 3px;
  }

  &[data-size="default"] {
    margin-inline-start: 7px;
    height: var(--scale-size-32);
  }

  &:is(:hover, :focus-visible) {
    background-color: var(--color-interaction-secondary-hover);
  }

  &:focus-visible {
    outline: var(--scale-size-2) solid var(--color-border-brand-default);
    outline-offset: var(--scale-size-2);
  }

  &:disabled {
    background-color: var(--color-interaction-secondary-disabled);
    cursor: not-allowed;
  }
}

.mt-url-field__copy-button {
  display: grid;
  place-items: center;
  padding: var(--scale-size-8);
  border-radius: var(--border-radius-button);
  transition: background-color 0.15s ease-out;
  margin-inline-end: var(--scale-size-6);

  &:is(:hover, :focus-visible) {
    background-color: var(--color-interaction-secondary-hover);
  }

  &:focus-visible {
    outline: var(--scale-size-2) solid var(--color-border-brand-default);
    outline-offset: var(--scale-size-2);
  }
}

.mt-url-field__hint {
  grid-area: hint;
  font-family: var(--font-family-body);
  font-size: var(--font-size-xs);
  line-height: var(--font-line-height-xs);
  color: var(--color-text-secondary-default);
  margin-top: 0.1875rem;
}
</style>
