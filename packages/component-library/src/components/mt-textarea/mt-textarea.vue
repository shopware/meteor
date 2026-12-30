<template>
  <div class="mt-textarea">
    <mt-field-label
      v-if="!!label"
      :for="id"
      :required="required"
      :has-error="hasError"
      :inheritance="!isInheritanceField ? 'none' : isInherited ? 'linked' : 'unlinked'"
      :style="{
        gridArea: 'label',
        marginBottom: 'var(--scale-size-2)',
      }"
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

    <mt-help-text
      v-if="!!helpText"
      :text="helpText"
      :style="{ gridArea: 'help-text', justifySelf: 'end' }"
    />

    <textarea
      :id="id"
      v-model="model"
      :class="[
        'mt-textarea__textarea',
        {
          'mt-textarea__textarea--error': hasError,
        },
      ]"
      :required="required"
      :disabled="disabled || isInherited"
      :name="name"
      :autocomplete="autocomplete"
      :placeholder="placeholder"
      :maxlength="maxLength"
      @change="$emit('change', ($event.target as HTMLTextAreaElement).value)"
      @focus="$emit('focus')"
      @blur="$emit('blur')"
    />

    <mt-field-error v-if="hasError" :error="error" :style="{ gridArea: 'error' }" />

    <div v-if="showFieldHint()" class="mt-textarea__hint">
      <mt-field-hint :hide-icon="!!$slots.hint">
        <slot name="hint">{{ hint }}</slot>
      </mt-field-hint>
    </div>

    <span v-if="!!maxLength" class="mt-textarea__max-length"
      >{{ model?.length ?? 0 }}/{{ maxLength }}</span
    >
  </div>
</template>

<script setup lang="ts">
import { computed, useSlots, useId } from "vue";
import MtFieldLabel from "../_internal/mt-field-label/mt-field-label.vue";
import MtFieldError from "../_internal/mt-field-error/mt-field-error.vue";
import type { FieldError } from "../_internal/mt-field-error/field-error";
import MtHelpText from "../mt-help-text/mt-help-text.vue";
import MtFieldHint from "../_internal/mt-field-hint/mt-field-hint.vue";

const model = defineModel<string>({
  type: String,
});

const id = useId();

defineEmits<{
  change: [value: string];
  "inheritance-remove": [];
  "inheritance-restore": [];
  focus: [];
  blur: [];
}>();

const props = defineProps<{
  required?: boolean;
  disabled?: boolean;
  name?: string;
  autocomplete?: string;
  label?: string;
  placeholder?: string;
  /**
   * An error in your business logic related to this field.
   *
   * For example: {"code": 500, "detail": "Error while saving"}
   */
  error?: FieldError | null;
  helpText?: string;
  maxLength?: number;
  isInherited?: boolean;
  isInheritanceField?: boolean;
  hint?: string | null;
}>();

const slots = useSlots();

const hasError = computed(() => !!props.error?.code || !!props.error?.detail);

const showFieldHint = () =>
  !!slots.hint || (props.hint != null && String(props.hint).trim() !== "");
</script>

<style scoped>
.mt-textarea {
  display: grid;
  grid-template-areas:
    "label help-text"
    "textarea textarea"
    "error error"
    "hint max-length";
  grid-template-columns: auto auto;
  justify-content: space-between;
}

.mt-textarea__textarea {
  resize: vertical;
  width: 100%;
  border: 1px solid var(--color-border-primary-default);
  line-height: var(--font-line-height-xs);
  font-family: var(--font-family-body);
  font-size: var(--font-size-xs);
  color: var(--color-text-primary-default);
  min-height: 125px;
  max-height: 300px;
  border-radius: var(--border-radius-xs);
  padding: var(--scale-size-12) var(--scale-size-16);
  grid-area: textarea;
  background-color: var(--color-background-primary-default);
  outline: none;

  &:focus-visible:not(.mt-textarea__textarea--error) {
    outline: var(--scale-size-2) solid var(--color-border-brand-default);
    outline-offset: var(--scale-size-2);
  }

  &::placeholder {
    color: var(--color-text-secondary-default);
  }

  &:disabled {
    color: var(--color-text-primary-disabled);
    background-color: var(--color-background-tertiary-default);
    cursor: not-allowed;
  }
}

.mt-textarea__textarea--error {
  border-color: var(--color-border-critical-default);
  background-color: var(--color-background-critical-default);
}

.mt-textarea__hint {
  grid-area: hint;
  font-family: var(--font-family-body);
  font-size: var(--font-size-xs);
  line-height: var(--font-line-height-xs);
  color: var(--color-text-secondary-default);
  margin-top: var(--scale-size-4);
}

.mt-textarea__max-length {
  grid-area: max-length;
  justify-self: end;
  font-family: var(--font-family-body);
  font-size: var(--font-size-xs);
  line-height: var(--font-line-height-xs);
  color: var(--color-text-secondary-default);
  margin-top: var(--scale-size-4);
}
</style>
