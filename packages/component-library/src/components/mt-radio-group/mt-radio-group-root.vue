<template>
  <div
    class="mt-radio-group-root"
    :class="{
      'mt-radio-group-root--future-remove-default-margin': future.removeDefaultMargin,
    }"
  >
    <mt-field-label
      v-if="label"
      :id="labelId"
      class="mt-radio-group-root__label"
      :disabled="disabled"
      :has-error="!!error"
      :style="{ gridArea: 'label' }"
    >
      {{ label }}
    </mt-field-label>

    <mt-help-text v-if="helpText" :text="helpText" :style="{ gridArea: 'help-text' }" />

    <div
      class="mt-radio-group-root__options"
      role="radiogroup"
      :aria-labelledby="label ? labelId : undefined"
      :aria-disabled="disabled || undefined"
      :aria-describedby="describedBy()"
      :style="{ gridArea: 'options' }"
    >
      <slot :disabled="disabled" :identification="identification" />
    </div>

    <mt-field-error :id="errorId" :error="error" :style="{ gridArea: 'error' }" />

    <div
      v-if="showFieldHint()"
      :id="hintId"
      class="mt-radio-group-root__hint"
      :style="{ gridArea: 'hint' }"
    >
      <mt-field-hint :hide-icon="!!$slots.hint">
        <slot name="hint">{{ hint }}</slot>
      </mt-field-hint>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, provide, readonly, useId, useSlots } from "vue";
import MtFieldLabel from "../_internal/mt-field-label/mt-field-label.vue";
import MtFieldError from "../_internal/mt-field-error/mt-field-error.vue";
import type { FieldError } from "../_internal/mt-field-error/field-error";
import MtHelpText from "../mt-help-text/mt-help-text.vue";
import MtFieldHint from "../_internal/mt-field-hint/mt-field-hint.vue";
import { useFutureFlags } from "@/composables/useFutureFlags";

const props = withDefaults(
  defineProps<{
    modelValue?: string | number | boolean | null;
    disabled?: boolean;
    ariaDescribedBy?: string;
    label?: string;
    helpText?: string;
    name?: string;
    /**
     * An error in your business logic related to this field.
     *
     * For example: {"code": 500, "detail": "Error while saving"}
     */
    error?: FieldError | null;
    /**
     * Optional caption below the field. The `#hint` slot takes precedence when provided.
     */
    hint?: string | null;
  }>(),
  {
    modelValue: null,
    disabled: false,
    ariaDescribedBy: undefined,
    label: "",
    helpText: "",
    name: undefined,
    error: undefined,
    hint: null,
  },
);

const slots = useSlots();

const showFieldHint = () =>
  !!slots.hint || (props.hint != null && String(props.hint).trim() !== "");

const emit = defineEmits<{
  "update:modelValue": [value: string | number | boolean | null];
}>();

const future = useFutureFlags();

const id = useId();
const labelId = useId();
const errorId = useId();
const hintId = useId();

const identification = computed(() => {
  if (props.name) {
    return props.name;
  }
  return `mt-field--${id}`;
});

const describedBy = () =>
  [props.ariaDescribedBy, props.error ? errorId : undefined, showFieldHint() ? hintId : undefined]
    .filter(Boolean)
    .join(" ") || undefined;

const selectedValue = computed({
  get: () => props.modelValue,
  set: (val) => emit("update:modelValue", val),
});

const selectOption = (value: string | number | boolean) => {
  selectedValue.value = value;
};

provide("radioGroupContext", {
  selectedValue: readonly(selectedValue),
  selectOption,
  disabled: computed(() => props.disabled),
  error: computed(() => !!props.error),
  name: computed(() => props.name || identification.value),
});
</script>

<style scoped>
.mt-radio-group-root {
  display: grid;
  grid-template-areas:
    "label help-text"
    "options options"
    "error error"
    "hint hint";
  grid-template-columns: 1fr auto;
  align-content: start;
  width: 100%;
  margin-bottom: var(--scale-size-32);
}

.mt-radio-group-root--future-remove-default-margin {
  margin-bottom: 0;
}

.mt-radio-group-root__label {
  line-height: var(--font-line-height-xs) !important;
  margin-bottom: var(--scale-size-2);
  font-size: var(--font-size-xs);
}

.mt-radio-group-root__options {
  display: flex;
  flex-direction: column;
  gap: var(--scale-size-8);
}

.mt-radio-group-root__hint {
  font-family: var(--font-family-body);
  font-size: var(--font-size-xs);
  line-height: var(--font-line-height-xs);
  color: var(--color-text-secondary-default);
  margin-top: 0.1875rem;
}
</style>
