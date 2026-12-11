<template>
  <div class="cm">
    <p class="cm__hint">
      Switch between the four themes in the toolbar. The contrast themes change the neutral borders,
      colored text and icons, and in dark also the colored borders and the focus ring.
    </p>

    <section class="cm__section">
      <h2 class="cm__title">Surfaces</h2>

      <div class="cm__fills">
        <div
          v-for="surface in surfaces"
          :key="surface.token"
          class="cm__fill cm__surface"
          :class="{ 'cm__surface--raised': surface.raised }"
          :style="{ background: `var(${surface.token})` }"
        >
          <code class="cm__token" :style="{ color: `var(--color-text-secondary-${surface.text})` }">
            {{ surface.name }}
          </code>
          <span :style="{ color: `var(--color-text-primary-${surface.text})` }">Primary text</span>
          <span :style="{ color: `var(--color-text-secondary-${surface.text})` }">
            Secondary text
          </span>
          <span class="cm__status" :style="{ color: `var(--color-text-brand-${surface.text})` }">
            <mt-icon
              name="solid-info-circle"
              size="16"
              :color="`var(--color-icon-brand-${surface.text})`"
              decorative
            />
            Brand text
          </span>
          <template v-if="surface.text === 'default'">
            <hr class="cm__divider" />
            <span class="cm__below">Below a divider</span>
          </template>
        </div>
      </div>
      <p class="cm__hint">
        The floating surface takes the inverse text and icons. The divider is the secondary border;
        there is no border token for the floating surface.
      </p>
    </section>

    <section class="cm__section">
      <h2 class="cm__title">On every neutral fill</h2>

      <div class="cm__fills">
        <div
          v-for="fill in fills"
          :key="fill.token"
          class="cm__fill"
          :style="{ background: `var(${fill.token})` }"
        >
          <code class="cm__token">{{ fill.name }}</code>

          <mt-text-field label="Name" placeholder="Placeholder" />

          <div class="cm__line">
            <mt-checkbox label="Off" />
            <mt-checkbox label="On" :checked="true" />
            <mt-switch label="Off" remove-top-margin />
            <mt-switch label="On" :checked="true" remove-top-margin />
          </div>

          <div class="cm__line">
            <mt-button variant="secondary" size="small">Secondary</mt-button>
            <mt-button variant="primary" size="small">Primary</mt-button>
            <mt-link as="a" href="#">Link</mt-link>
          </div>

          <div class="cm__line">
            <span
              v-for="status in statuses"
              :key="status.name"
              class="cm__status"
              :style="{ color: `var(--color-text-${status.name}-default)` }"
            >
              <mt-icon
                :name="status.icon"
                size="16"
                :color="`var(--color-icon-${status.name}-default)`"
                decorative
              />
              {{ status.label }}
            </span>
          </div>

          <div class="cm__line">
            <span
              v-for="status in statuses"
              :key="status.name"
              class="cm__outline"
              :style="{ borderColor: `var(--color-border-${status.name}-default)` }"
            />
            <span class="cm__outline cm__outline--focus" />
          </div>
        </div>
      </div>
    </section>

    <section class="cm__section">
      <h2 class="cm__title">Colored text on its own background</h2>

      <div class="cm__line">
        <button
          v-for="status in statuses"
          :key="status.name"
          type="button"
          class="cm__tinted"
          :style="tinted(status.name)"
        >
          <mt-icon :name="status.icon" size="16" decorative />
          {{ status.label }}
        </button>
      </div>
      <p class="cm__hint">Hover and press them: text, icon and background change together.</p>
    </section>

    <section class="cm__section">
      <h2 class="cm__title">Buttons and links</h2>

      <div v-for="disabled in [false, true]" :key="String(disabled)" class="cm__line">
        <mt-button variant="primary" :disabled="disabled">Primary</mt-button>
        <mt-button variant="secondary" :disabled="disabled">Secondary</mt-button>
        <mt-button variant="tertiary" :disabled="disabled">Tertiary</mt-button>
        <mt-button variant="critical" :disabled="disabled">Critical</mt-button>
        <mt-button variant="primary" ghost :disabled="disabled">Primary ghost</mt-button>
        <mt-button variant="critical" ghost :disabled="disabled">Critical ghost</mt-button>
        <mt-link as="a" href="#" :disabled="disabled">Link</mt-link>
        <mt-link as="a" href="#" variant="critical" :disabled="disabled">Critical link</mt-link>
        <mt-link as="a" href="#" variant="neutral" :disabled="disabled">Neutral link</mt-link>
      </div>
    </section>

    <section class="cm__section">
      <h2 class="cm__title">Form fields</h2>

      <div class="cm__grid">
        <mt-text-field label="Empty" placeholder="Placeholder" />
        <mt-text-field label="Filled" model-value="Shopware" help-text="Help text" />
        <mt-text-field label="With hint" model-value="Shopware" hint="A hint below the field" />
        <mt-text-field label="With error" model-value="Shopware" :error="error" />
        <mt-text-field label="Disabled" model-value="Shopware" disabled />
        <mt-password-field label="Password" model-value="secret" />
        <mt-number-field label="Number" :model-value="42" />
        <mt-unit-field label="Unit" :model-value="12" measurement-type="length" default-unit="mm" />
        <mt-select label="Select" :options="options" model-value="a" />
        <mt-select label="Select with error" :options="options" :error="error" />
        <mt-datepicker label="Date" date-type="date" model-value="2026-12-11T00:00:00.000Z" />
        <mt-search placeholder="Search" />
        <mt-textarea label="Textarea" model-value="Some text" />
        <mt-textarea label="Textarea with error" model-value="Some text" :error="error" />
      </div>
    </section>

    <section class="cm__section">
      <h2 class="cm__title">Selection controls</h2>

      <div class="cm__line">
        <mt-checkbox label="Unchecked" />
        <mt-checkbox label="Checked" :checked="true" />
        <mt-checkbox label="Partial" :checked="true" partial />
        <mt-checkbox label="Error" :error="error" />
        <mt-checkbox label="Disabled" disabled />
        <mt-checkbox label="Disabled checked" :checked="true" disabled />
        <mt-checkbox label="Bordered" bordered />
      </div>

      <div class="cm__line">
        <mt-switch label="Off" remove-top-margin />
        <mt-switch label="On" :checked="true" remove-top-margin />
        <mt-switch label="Error" :error="error" remove-top-margin />
        <mt-switch label="Disabled" disabled remove-top-margin />
        <mt-switch label="Disabled on" :checked="true" disabled remove-top-margin />
        <mt-switch label="Bordered" bordered remove-top-margin />
      </div>

      <div class="cm__grid">
        <mt-radio-group-root v-model="radio" label="Radio group" name="cm-radio">
          <mt-radio-group-list>
            <mt-radio-group-item id="cm-radio-1" value="one" label="Selected" />
            <mt-radio-group-item id="cm-radio-2" value="two" label="Not selected" />
            <mt-radio-group-item id="cm-radio-3" value="three" label="Disabled" disabled />
          </mt-radio-group-list>
        </mt-radio-group-root>

        <mt-radio-group-root
          v-model="radioWithError"
          label="Radio group with error"
          name="cm-radio-error"
          :error="error"
        >
          <mt-radio-group-list>
            <mt-radio-group-item id="cm-radio-error-1" value="one" label="Selected" />
            <mt-radio-group-item id="cm-radio-error-2" value="two" label="Not selected" />
          </mt-radio-group-list>
        </mt-radio-group-root>

        <component :is="Slider" v-model="slider" label="Slider" :min="0" :max="100" />
        <component :is="Slider" v-model="range" label="Range" :min="0" :max="100" is-range />
      </div>

      <div class="cm__line">
        <mt-segmented-control :actions="actions" disable-context />
      </div>
    </section>

    <section class="cm__section">
      <h2 class="cm__title">Feedback</h2>

      <div class="cm__grid">
        <mt-banner
          v-for="variant in variants"
          :key="variant"
          :variant="variant"
          :title="`Banner ${variant}`"
        >
          A message with a <mt-link as="a" href="#">link</mt-link> in it.
        </mt-banner>
      </div>

      <div class="cm__grid">
        <mt-inline-alert v-for="variant in variants" :key="variant" :variant="variant">
          Inline alert {{ variant }}
        </mt-inline-alert>
      </div>

      <div class="cm__line">
        <mt-badge v-for="variant in variants" :key="variant" :variant="variant">
          Badge {{ variant }}
        </mt-badge>
        <mt-badge
          v-for="variant in variants"
          :key="`dot-${variant}`"
          :variant="variant"
          status-indicator
        >
          {{ variant }}
        </mt-badge>
      </div>

      <div class="cm__line">
        <mt-status-dot
          v-for="variant in variants"
          :key="variant"
          :variant="variant"
          :label="variant"
        />
      </div>

      <div class="cm__grid">
        <mt-progress-bar :model-value="40" :max-value="100" label="Progress" />
        <mt-progress-bar
          :model-value="70"
          :max-value="100"
          label="Progress with error"
          :error="error"
        />
      </div>
    </section>

    <section class="cm__section">
      <h2 class="cm__title">Navigation</h2>

      <mt-tabs :items="tabs" default-item="one" />

      <div class="cm__line">
        <mt-stepper :steps="steps" :current-step="1" orientation="horizontal" />
      </div>

      <div class="cm__line">
        <mt-pagination :current-page="3" :limit="25" :total-items="250" />
      </div>
    </section>

    <section class="cm__section">
      <h2 class="cm__title">Card</h2>

      <mt-card title="Card title" subtitle="Card subtitle">
        <div class="cm__grid">
          <mt-text-field label="Field in a card" placeholder="Placeholder" />
          <mt-select label="Select in a card" :options="options" />
        </div>
        <div class="cm__line">
          <mt-checkbox label="Checkbox" />
          <mt-switch label="Switch" remove-top-margin />
          <mt-button variant="secondary">Secondary</mt-button>
        </div>
      </mt-card>
    </section>

    <section class="cm__section">
      <h2 class="cm__title">Modal</h2>

      <mt-modal-root>
        <mt-modal title="Modal title" subtitle="Modal subtitle" width="s">
          <mt-text>Body text in a modal, with a <mt-link href="#">link</mt-link>.</mt-text>
          <div class="cm__grid">
            <mt-text-field label="Field in a modal" placeholder="Placeholder" />
            <mt-select label="Select in a modal" :options="options" />
          </div>
          <div class="cm__line">
            <mt-checkbox label="Checkbox" />
            <mt-switch label="Switch" remove-top-margin />
          </div>

          <template #footer>
            <div class="cm__footer">
              <mt-modal-close :as="MtButton" variant="secondary">Cancel</mt-modal-close>
              <mt-modal-close :as="MtButton" variant="primary">Save</mt-modal-close>
            </div>
          </template>
        </mt-modal>

        <mt-modal-trigger :as="MtButton" variant="secondary">Open modal</mt-modal-trigger>
      </mt-modal-root>
    </section>
  </div>
</template>

<script setup lang="ts">
import { ref, type Component } from "vue";
import {
  MtBadge,
  MtBanner,
  MtButton,
  MtCard,
  MtCheckbox,
  MtDatepicker,
  MtIcon,
  MtInlineAlert,
  MtLink,
  MtModal,
  MtModalClose,
  MtModalRoot,
  MtModalTrigger,
  MtNumberField,
  MtPagination,
  MtPasswordField,
  MtProgressBar,
  MtRadioGroupItem,
  MtRadioGroupList,
  MtRadioGroupRoot,
  MtSearch,
  MtSelect,
  MtSlider,
  MtStatusDot,
  MtStepper,
  MtSwitch,
  MtTabs,
  MtText,
  MtTextarea,
  MtTextField,
  MtUnitField,
} from "../index";
import MtSegmentedControl from "../components/mt-segmented-control/mt-segmented-control.vue";

// The typed props of the slider ask for internal props of the base field
const Slider = MtSlider as Component;

const surfaces = [
  { name: "surface-sunken", token: "--color-elevation-surface-sunken", text: "default" },
  { name: "surface-default", token: "--color-elevation-surface-default", text: "default" },
  {
    name: "surface-raised",
    token: "--color-elevation-surface-raised",
    text: "default",
    raised: true,
  },
  { name: "floating-default", token: "--color-elevation-floating-default", text: "inverse" },
];

const fills = [
  { name: "surface-default", token: "--color-elevation-surface-default" },
  { name: "background-primary", token: "--color-background-primary-default" },
  { name: "background-secondary", token: "--color-background-secondary-default" },
  { name: "background-tertiary", token: "--color-background-tertiary-default" },
];

const statuses = [
  { name: "brand", label: "Brand", icon: "solid-info-circle" },
  { name: "critical", label: "Critical", icon: "solid-times-circle" },
  { name: "attention", label: "Attention", icon: "solid-exclamation-triangle" },
  { name: "positive", label: "Positive", icon: "solid-check-circle" },
  { name: "accent", label: "Accent", icon: "solid-sparkles" },
];

const variants = ["neutral", "info", "attention", "critical", "positive"] as const;

const error = { code: 0, detail: "This value is not valid." };

const options = [
  { id: 1, label: "Option A", value: "a" },
  { id: 2, label: "Option B", value: "b" },
];

const actions = [
  { id: "one", label: "Pressed", isPressed: true, onClick: () => {} },
  { id: "two", label: "Default", onClick: () => {} },
  "divider" as const,
  { id: "three", label: "Critical", isCritical: true, onClick: () => {} },
  { id: "four", label: "Critical pressed", isCritical: true, isPressed: true, onClick: () => {} },
  { id: "five", label: "Disabled", disabled: true, onClick: () => {} },
];

const tabs = [
  { label: "Active", name: "one" },
  { label: "Default", name: "two" },
  { label: "With error", name: "three", hasError: true },
  { label: "Disabled", name: "four", disabled: true },
];

const steps = [{ label: "Account", completed: true }, { label: "Shipping" }, { label: "Payment" }];

const radio = ref("one");
const radioWithError = ref("one");
const slider = ref(40);
const range = ref([20, 70]);

// The text, icon and background of one status group, each state on the same state
function tinted(name: string) {
  return Object.fromEntries(
    ["default", "hover", "pressed"].flatMap((state) => [
      [`--cm-text-${state}`, `var(--color-text-${name}-${state})`],
      [`--cm-background-${state}`, `var(--color-background-${name}-${state})`],
    ]),
  );
}
</script>

<style scoped>
.cm {
  display: flex;
  flex-direction: column;
  gap: var(--scale-size-32);
  padding: var(--scale-size-24);
  font-family: var(--font-family-body);
  color: var(--color-text-primary-default);
  background: var(--color-elevation-surface-default);
}

.cm__section {
  display: flex;
  flex-direction: column;
  gap: var(--scale-size-16);
}

.cm__title {
  margin: 0;
  font-size: var(--font-size-m);
  font-weight: var(--font-weight-semibold);
}

.cm__hint {
  margin: 0;
  font-size: var(--font-size-xs);
  color: var(--color-text-secondary-default);
}

.cm__fills {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: var(--scale-size-16);
}

.cm__fill {
  display: flex;
  flex-direction: column;
  gap: var(--scale-size-16);
  padding: var(--scale-size-16);
  border: 1px solid var(--color-border-secondary-default);
  border-radius: var(--border-radius-m);
}

.cm__surface {
  gap: var(--scale-size-8);
  font-size: var(--font-size-xs);
}

.cm__surface--raised {
  box-shadow: 0 var(--scale-size-4) var(--scale-size-16) var(--color-elevation-shadow-default);
}

.cm__divider {
  width: 100%;
  margin: var(--scale-size-4) 0;
  border: 0;
  border-top: 1px solid var(--color-border-secondary-default);
}

.cm__below {
  color: var(--color-text-secondary-default);
}

.cm__token {
  font-size: var(--font-size-2xs);
  color: var(--color-text-secondary-default);
}

.cm__grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(var(--scale-size-256), 1fr));
  gap: var(--scale-size-16);
  align-items: start;
}

.cm__line {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--scale-size-16);
}

.cm__footer {
  display: flex;
  justify-content: flex-end;
  gap: var(--scale-size-8);
}

.cm__status {
  display: inline-flex;
  align-items: center;
  gap: var(--scale-size-4);
  font-size: var(--font-size-xs);
}

.cm__outline {
  width: var(--scale-size-32);
  height: var(--scale-size-24);
  border: 1px solid;
  border-radius: var(--border-radius-xs);
}

.cm__outline--focus {
  border: 0;
  outline: 2px solid var(--color-border-brand-default);
  outline-offset: 2px;
}

.cm__tinted {
  display: inline-flex;
  align-items: center;
  gap: var(--scale-size-8);
  padding: var(--scale-size-8) var(--scale-size-12);
  border: 0;
  border-radius: var(--border-radius-xs);
  font-family: inherit;
  font-size: var(--font-size-xs);
  font-weight: var(--font-weight-medium);
  color: var(--cm-text-default);
  background: var(--cm-background-default);
  cursor: pointer;
}

.cm__tinted:hover {
  color: var(--cm-text-hover);
  background: var(--cm-background-hover);
}

.cm__tinted:active {
  color: var(--cm-text-pressed);
  background: var(--cm-background-pressed);
}
</style>
