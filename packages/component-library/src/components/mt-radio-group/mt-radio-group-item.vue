<template>
  <div
    class="mt-radio-group-item"
    :class="{
      'mt-radio-group-item--disabled': isDisabled,
    }"
    @change="onChange"
  >
    <div class="mt-radio-group-item__indicator">
      <MtRadioGroupIndicator
        :id="id"
        :name="name"
        :value="value"
        :checked="checked"
        :disabled="isDisabled"
        :required="required"
        :aria-described-by="ariaDescribedBy"
        :error="error"
      />
    </div>
    <label :for="id" class="mt-radio-group-item__label">
      {{ label }}
    </label>
  </div>
</template>

<script setup lang="ts">
import { computed, inject } from "vue";
import MtRadioGroupIndicator from "./mt-radio-group-indicator.vue";
import type { RadioGroupContext } from "./_internal/mt-radio-group-context";

const props = withDefaults(
  defineProps<{
    id: string;
    value: string | number | boolean;
    label: string;
    /**
     * Disables this option. The option is also disabled when the whole group is disabled.
     */
    disabled?: boolean;
    required?: boolean;
    ariaDescribedBy?: string;
    error?: boolean;
  }>(),
  {
    disabled: false,
    required: false,
    ariaDescribedBy: undefined,
    error: false,
  },
);

const radioGroup = inject<RadioGroupContext>("radioGroupContext");

if (!radioGroup) {
  throw new Error("MtRadioGroupItem must be used within MtRadioGroupRoot");
}

const radioGroupContext = radioGroup;

const name = computed(() => radioGroupContext.name.value);

const checked = computed(() => radioGroupContext.selectedValue.value === props.value);

const isDisabled = computed(() => radioGroupContext.disabled.value || props.disabled);

function onChange() {
  if (isDisabled.value) {
    return;
  }

  radioGroupContext.selectOption(props.value);
}
</script>

<style scoped>
.mt-radio-group-item {
  position: relative;
  display: flex;
  flex-direction: row;
  align-items: flex-start;
  gap: var(--scale-size-8);
  cursor: pointer;
}

/* As tall as the first line of the label, so the radio stays centered on it when the label wraps */
.mt-radio-group-item__indicator {
  display: flex;
  align-items: center;
  flex-shrink: 0;
  height: var(--font-line-height-xs);
}

.mt-radio-group-item__label {
  color: var(--color-text-primary-default);
  font-family: var(--font-family-body);
  font-size: var(--font-size-xs);
  font-weight: var(--font-weight-regular);
  line-height: var(--font-line-height-xs);
  cursor: inherit;
  user-select: none;

  &::after {
    content: "";
    position: absolute;
    inset: 0;
  }
}

.mt-radio-group-item--disabled {
  cursor: not-allowed;

  .mt-radio-group-item__label {
    color: var(--color-text-primary-disabled);
  }
}
</style>
