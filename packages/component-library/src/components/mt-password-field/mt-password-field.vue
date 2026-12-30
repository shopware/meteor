<template>
  <mt-base-field
    class="mt-password-field"
    :disabled="disabled"
    :required="required"
    :is-inherited="isInherited"
    :is-inheritance-field="isInheritanceField"
    :disable-inheritance-toggle="disableInheritanceToggle"
    :has-focus="hasFocus"
    :help-text="helpText"
    :name="name"
    :size="size"
    @inheritance-restore="$emit('inheritance-restore', $event)"
    @inheritance-remove="$emit('inheritance-remove', $event)"
  >
    <template #label>
      {{ label }}
    </template>

    <template #field-prefix>
      <slot name="prefix" />
    </template>

    <template #element="{ identification }">
      <input
        :id="createInputId(identification)"
        :type="showPassword ? 'text' : 'password'"
        :name="identification"
        :autocomplete="autocomplete"
        :placeholder="placeholder"
        :disabled="disabled || isInherited"
        :value="model ?? ''"
        :aria-label="label || undefined"
        class="mt-password-field__input"
        @input="onInput"
        @change.stop="onChange"
        @keyup.enter="$emit('submit')"
        @focus="setFocus"
        @blur="removeFocus"
      />

      <button
        v-if="toggable"
        type="button"
        class="mt-password-field__visibility-toggle"
        :aria-label="showPassword ? t('hidePassword') : t('showPassword')"
        :disabled="disabled || isInherited"
        @click.prevent="showPassword = !showPassword"
      >
        <mt-icon
          :name="showPassword ? 'regular-eye-slash' : 'regular-eye'"
          size="var(--scale-size-16)"
          aria-hidden="true"
        />
      </button>
    </template>

    <template #field-suffix>
      <slot name="suffix" />
    </template>

    <template #error>
      <mt-field-error v-if="!!error" :error="error" />
    </template>

    <template #field-hint>
      <mt-field-hint v-if="showFieldHint()" :hide-icon="!!$slots.hint">
        <slot name="hint">
          {{ hint }}
        </slot>
      </mt-field-hint>
    </template>
  </mt-base-field>
</template>

<script setup lang="ts">
import { ref, useSlots } from "vue";
import MtBaseField from "../_internal/mt-base-field/mt-base-field.vue";
import MtFieldError from "../_internal/mt-field-error/mt-field-error.vue";
import type { FieldError } from "../_internal/mt-field-error/field-error";
import MtFieldHint from "../_internal/mt-field-hint/mt-field-hint.vue";
import MtIcon from "../mt-icon/mt-icon.vue";
import { useI18n } from "vue-i18n";

const model = defineModel<string>();

const props = withDefaults(
  defineProps<{
    label?: string | null;
    placeholder?: string;
    disabled?: boolean;
    /**
     * An error in your business logic related to this field.
     *
     * For example: {"code": 500, "detail": "Error while saving"}
     */
    error?: FieldError | null;
    hint?: string | null;
    toggable?: boolean;
    name?: string | undefined;
    autocomplete?: string;
    // additions to align with base-field
    required?: boolean;
    helpText?: string;
    size?: "small" | "default";
    isInherited?: boolean;
    isInheritanceField?: boolean;
    disableInheritanceToggle?: boolean;
    idSuffix?: string;
  }>(),
  {
    label: null,
    placeholder: "",
    autocomplete: undefined,
    toggable: true,
    error: null,
    hint: null,
    required: false,
    helpText: "",
    size: "default",
    isInherited: false,
    isInheritanceField: false,
    disableInheritanceToggle: false,
    idSuffix: "",
    name: undefined,
  },
);

const slots = useSlots();

const showFieldHint = () =>
  !!slots.hint || (props.hint != null && String(props.hint).trim() !== "");

const emit = defineEmits<{
  (e: "change", value: string): void;
  (e: "submit"): void;
  (e: "inheritance-restore", value: unknown): void;
  (e: "inheritance-remove", value: unknown): void;
  (e: "update:modelValue", value: string): void;
}>();

defineSlots<{
  prefix?: unknown;
  suffix?: unknown;
  hint?: unknown;
}>();

const showPassword = ref(false);
const hasFocus = ref(false);

function onInput(event: Event) {
  const target = event.target as HTMLInputElement;
  emit("update:modelValue", target.value);
}

function onChange(event: Event) {
  const target = event.target as HTMLInputElement;
  emit("change", target.value);
}

function setFocus() {
  hasFocus.value = true;
}

function removeFocus() {
  hasFocus.value = false;
}

function createInputId(identification: string): string {
  if (!props.idSuffix || props.idSuffix.length <= 0) {
    return identification;
  }
  return `${identification}-${props.idSuffix}`;
}

const { t } = useI18n({
  messages: {
    en: {
      showPassword: "Show password",
      hidePassword: "Hide password",
    },
    de: {
      showPassword: "Passwort anzeigen",
      hidePassword: "Passwort verbergen",
    },
  },
});
</script>

<style scoped>
.mt-password-field :deep(.mt-block-field__block) {
  background-color: var(--color-background-primary-default);

  &:has(input:disabled) {
    background-color: var(--color-background-tertiary-default);
  }
}

.mt-password-field.has--error :deep(.mt-block-field__block) {
  background-color: var(--color-background-critical-default);
}

.mt-password-field__visibility-toggle {
  align-self: center;
  display: grid;
  place-items: center;
  border-radius: var(--border-radius-xs);
  height: var(--scale-size-32);
  width: var(--scale-size-32);
  margin-right: var(--scale-size-8);

  &:is(:hover, :focus-visible) {
    background-color: var(--color-interaction-secondary-hover);
  }

  &:focus-visible {
    outline: 2px solid var(--color-border-brand-default);
  }
}
</style>
