<template>
  <div class="sh">
    <section class="sh__section">
      <h2 class="sh__title">Scale</h2>

      <div class="sh__scale">
        <div v-for="size in sizes" :key="size" class="sh__swatch-cell">
          <div class="sh__swatch" :style="{ boxShadow: `var(--shadow-${size})` }">
            {{ size }}
          </div>
          <code class="sh__value">--shadow-{{ size }}</code>
        </div>
      </div>
      <p class="sh__hint">
        The tokens of the tokens package. Every size adds one layer that reaches twice as far. The
        layers of xs and s are tight contact shadows. From m on they are softer, which lifts an
        element off the page. In dark, every layer is four times as strong.
      </p>
    </section>

    <section class="sh__section">
      <h2 class="sh__title">Roles</h2>

      <dl class="sh__roles">
        <template v-for="alias in aliases" :key="alias.name">
          <dt>
            <code>--shadow-{{ alias.name }}</code>
          </dt>
          <dd>{{ alias.size }}, {{ alias.use }}</dd>
        </template>
      </dl>
      <p class="sh__hint">
        A role points at a size, the way <code>border-radius-card</code> points at a radius. Cards,
        sticky bars, menus and modals also get <code>--shadow-ring</code> in place of their border.
        In dark and in the contrast mode the ring is one pixel in the secondary border color.
      </p>
    </section>

    <section class="sh__section">
      <h2 class="sh__title">Where a shadow could go</h2>

      <div class="sh__samples">
        <figure class="sh__figure">
          <div class="sh__sample sh__sample--card">
            <strong>Card</strong>
            <span>Content that sits on the page.</span>
          </div>
          <figcaption>Cards</figcaption>
        </figure>

        <figure class="sh__figure">
          <div class="sh__sample sh__sample--card sh__sample--interactive" tabindex="0">
            <strong>Clickable card</strong>
            <span>Hover or focus it.</span>
          </div>
          <figcaption>Card, hovered</figcaption>
        </figure>

        <figure class="sh__figure">
          <div class="sh__sample sh__sample--bar">
            <span>3 items selected</span>
            <mt-button variant="secondary" size="x-small">Edit</mt-button>
            <mt-button variant="critical" size="x-small">Delete</mt-button>
          </div>
          <figcaption>Sticky bars</figcaption>
        </figure>

        <figure class="sh__figure">
          <div class="sh__sample sh__sample--menu">
            <span class="sh__menu-item sh__menu-item--active">Edit</span>
            <span class="sh__menu-item">Duplicate</span>
            <span class="sh__menu-item">Move</span>
            <span class="sh__menu-item">Delete</span>
          </div>
          <figcaption>Menus, dropdowns</figcaption>
        </figure>

        <figure class="sh__figure">
          <div class="sh__sample sh__sample--tooltip">Tooltip text</div>
          <figcaption>Tooltips</figcaption>
        </figure>

        <figure class="sh__figure">
          <div class="sh__sample sh__sample--toast">
            <mt-icon name="solid-check-circle" size="16" decorative />
            Product saved
          </div>
          <figcaption>Toasts</figcaption>
        </figure>

        <figure class="sh__figure sh__figure--wide">
          <div class="sh__backdrop">
            <div class="sh__sample sh__sample--modal">
              <strong>Modal title</strong>
              <span>A dialog above the backdrop.</span>
              <div class="sh__line sh__line--end">
                <mt-button variant="secondary" size="small">Cancel</mt-button>
                <mt-button variant="primary" size="small">Save</mt-button>
              </div>
            </div>
          </div>
          <figcaption>Modals</figcaption>
        </figure>
      </div>
    </section>

    <section class="sh__section">
      <h2 class="sh__title">Sortable cards</h2>

      <ol ref="sortableList" class="sh__sortable" :class="{ 'is-sorting': drag }">
        <li
          v-for="(method, index) in methods"
          :key="method.id"
          class="sh__sortable-item"
          :class="{
            'is-dragged': drag?.from === index && !drag.dropping,
            'is-dropping': drag?.from === index && drag.dropping,
          }"
          :style="sortableStyle(index)"
          @pointerdown="startDrag($event, index)"
          @pointermove="moveDrag"
          @pointerup="endDrag(true)"
          @pointercancel="endDrag(false)"
        >
          <button
            :ref="(element) => setHandle(method.id, element)"
            class="sh__sortable-handle"
            type="button"
            :aria-label="`Move ${method.name}. Use the arrow keys.`"
            @keydown.up.prevent="moveByKey(index, -1)"
            @keydown.down.prevent="moveByKey(index, 1)"
          >
            <mt-icon name="solid-grip-vertical-s" size="16" decorative />
          </button>
          <div class="sh__sortable-text">
            <strong>{{ method.name }}</strong>
            <span>{{ method.description }}</span>
          </div>
        </li>
      </ol>
      <p class="sh__hint" aria-live="polite">
        {{ announcement || "Drag a card, or focus its handle and use the arrow keys." }}
      </p>
      <p class="sh__hint">
        A card rests on <code>--shadow-card</code>, takes <code>--shadow-card-hover</code> on hover
        and <code>--shadow-dragged</code> while it is dragged. The ring stays in every state.
      </p>
    </section>

    <section class="sh__section">
      <h2 class="sh__title">Cards</h2>

      <div class="sh__cards">
        <mt-card title="General" subtitle="A card with form fields">
          <div class="sh__grid">
            <mt-text-field label="Name" model-value="Shopware" />
            <mt-select label="Category" :options="options" model-value="a" />
          </div>
          <div class="sh__line">
            <mt-switch label="Active" :model-value="true" remove-top-margin />
            <mt-checkbox label="Featured" />
          </div>
        </mt-card>

        <mt-card title="Actions" subtitle="A card with buttons">
          <div class="sh__line">
            <mt-button variant="primary">Save</mt-button>
            <mt-button variant="secondary">Cancel</mt-button>
            <mt-button variant="critical">Delete</mt-button>
          </div>
        </mt-card>
      </div>
    </section>

    <section class="sh__section">
      <h2 class="sh__title">Buttons</h2>

      <div v-for="size in buttonSizes" :key="size" class="sh__line">
        <mt-button variant="primary" :size="size">Primary</mt-button>
        <mt-button variant="secondary" :size="size">Secondary</mt-button>
        <mt-button variant="critical" :size="size">Critical</mt-button>
        <mt-button variant="tertiary" :size="size">Tertiary</mt-button>
        <mt-button variant="primary" ghost :size="size">Ghost</mt-button>
        <mt-button variant="secondary" :size="size" disabled>Disabled</mt-button>
      </div>

      <div class="sh__line">
        <mt-segmented-control :actions="actions" disable-context />
      </div>
    </section>

    <section class="sh__section">
      <h2 class="sh__title">Inputs</h2>

      <div class="sh__grid">
        <mt-text-field label="Text" placeholder="Placeholder" />
        <mt-text-field label="Disabled" model-value="Shopware" disabled />
        <mt-text-field label="With error" model-value="Shopware" :error="error" />
        <mt-number-field label="Number" :model-value="42" />
        <mt-select label="Select, open it" :options="options" model-value="a" />
        <mt-datepicker
          label="Date, open it"
          date-type="date"
          model-value="2026-12-14T00:00:00.000Z"
        />
        <mt-colorpicker label="Color, open it" model-value="#0870ff" />
        <mt-search placeholder="Search" />
        <mt-textarea label="Textarea" model-value="Some text" />
      </div>
    </section>

    <section class="sh__section">
      <h2 class="sh__title">Floating elements</h2>

      <div class="sh__line">
        <mt-dropdown-menu-root>
          <mt-dropdown-menu-trigger as-child>
            <mt-button variant="secondary">Open menu</mt-button>
          </mt-dropdown-menu-trigger>

          <mt-dropdown-menu-portal>
            <mt-action-menu>
              <mt-action-menu-item icon="file-text">Documentation</mt-action-menu-item>
              <mt-action-menu-item icon="duplicate">Duplicate</mt-action-menu-item>
              <mt-action-menu-item icon="copy">Copy</mt-action-menu-item>
              <mt-action-menu-item icon="download">Download</mt-action-menu-item>
            </mt-action-menu>
          </mt-dropdown-menu-portal>
        </mt-dropdown-menu-root>

        <mt-popover title="Settings">
          <template #trigger="{ toggleFloatingUi }">
            <mt-button variant="secondary" @click.stop="toggleFloatingUi">Open popover</mt-button>
          </template>

          <template #popover-items__base>
            <mt-popover-item label="Columns" icon="solid-bars" />
            <mt-popover-item label="Show stripes" icon="solid-grip-lines" />
            <mt-popover-item label="Show outlines" icon="solid-hashtag" />
          </template>
        </mt-popover>

        <mt-tooltip content="A tooltip above the page">
          <template #default="params">
            <mt-button variant="secondary" v-bind="params">Hover for a tooltip</mt-button>
          </template>
        </mt-tooltip>

        <mt-button variant="secondary" @click="addSnackbar({ message: 'Product saved' })">
          Show snackbar
        </mt-button>

        <mt-modal-root>
          <mt-modal title="Modal title" subtitle="Modal subtitle" width="s">
            <mt-text>A dialog with a select, so a dropdown sits above a modal.</mt-text>
            <mt-select label="Select in a modal" :options="options" />

            <template #footer>
              <div class="sh__line sh__line--end">
                <mt-modal-close :as="MtButton" variant="secondary">Cancel</mt-modal-close>
                <mt-modal-close :as="MtButton" variant="primary">Save</mt-modal-close>
              </div>
            </template>
          </mt-modal>

          <mt-modal-trigger :as="MtButton" variant="secondary">Open modal</mt-modal-trigger>
        </mt-modal-root>
      </div>

      <mt-snackbar />
    </section>
  </div>
</template>

<script setup lang="ts">
import { nextTick, onBeforeUnmount, onMounted, ref } from "vue";
import type { ComponentPublicInstance } from "vue";
import {
  MtActionMenu,
  MtActionMenuItem,
  MtButton,
  MtCard,
  MtCheckbox,
  MtColorpicker,
  MtDatepicker,
  MtDropdownMenuPortal,
  MtDropdownMenuRoot,
  MtDropdownMenuTrigger,
  MtIcon,
  MtModal,
  MtModalClose,
  MtModalRoot,
  MtModalTrigger,
  MtNumberField,
  MtPopover,
  MtPopoverItem,
  MtSearch,
  MtSelect,
  MtSnackbar,
  MtSwitch,
  MtText,
  MtTextarea,
  MtTextField,
  MtTooltip,
  useSnackbar,
} from "../index";
import MtSegmentedControl from "../components/mt-segmented-control/mt-segmented-control.vue";

const sizes = ["xs", "s", "m", "l", "xl", "2xl"];

const aliases = [
  { name: "card", size: "m", use: "cards" },
  { name: "card-hover", size: "l", use: "clickable cards on hover and focus" },
  { name: "popover", size: "l", use: "menus, dropdowns, popovers and flyouts" },
  { name: "modal", size: "2xl", use: "modals" },
  { name: "dragged", size: "xl", use: "elements while they are dragged" },
];

// `ring` marks the rules whose border turns into a ring. The border goes completely: a transparent
// one would leave a gap between the ring and the content that reaches the edge.
const rules = [
  { shadow: "card", ring: true, selectors: [".mt-card", ".sh__sample--card"] },
  {
    shadow: "card-hover",
    ring: true,
    selectors: [".sh__sample--interactive:is(:hover, :focus-visible)"],
  },
  { shadow: "l", ring: true, selectors: [".sh__sample--bar"] },
  {
    shadow: "popover",
    ring: true,
    selectors: [
      ".mt-action-menu",
      ".mt-popover__content",
      ".mt-select-result-list__content",
      ".mt-unit-select",
      ".mt-colorpicker__colorpicker",
      ".dp__menu",
      ".sh__sample--menu",
    ],
  },
  {
    shadow: "m",
    ring: false,
    selectors: ["[role='tooltip']", ".mt-tooltip--dark", ".sh__sample--tooltip"],
  },
  {
    shadow: "xl",
    ring: false,
    selectors: [".mt-snackbar-notification", ".mt-toast-notification", ".sh__sample--toast"],
  },
  { shadow: "modal", ring: true, selectors: [".mt-modal", ".sh__sample--modal"] },
];

const scope = "html.sh-on";

// The components do not use the shadow tokens yet, so this style sheet puts them on. It is a
// global one, so it also reaches the elements teleported to the body.
const css = rules
  .map((rule) => {
    const selectors = rule.selectors.map((selector) => `${scope} ${selector}`).join(", ");
    const shadow = `var(--shadow-${rule.shadow})`;
    return rule.ring
      ? `${selectors} { box-shadow: var(--shadow-ring), ${shadow} !important; border: none !important; }`
      : `${selectors} { box-shadow: ${shadow} !important; }`;
  })
  .join("\n");

const style = document.createElement("style");
style.textContent = css;

onMounted(() => {
  document.head.appendChild(style);
  document.documentElement.classList.add("sh-on");
});

onBeforeUnmount(() => {
  style.remove();
  document.documentElement.classList.remove("sh-on");
});

const methods = ref([
  { id: 1, name: "Invoice", description: "Payment within 14 days" },
  { id: 2, name: "Credit card", description: "Charged when the order ships" },
  { id: 3, name: "Direct debit", description: "Collected from the bank account" },
  { id: 4, name: "Paid in advance", description: "Ships after the payment arrives" },
  { id: 5, name: "Cash on delivery", description: "Paid to the carrier" },
]);

type Slot = { top: number; height: number };
type Drag = {
  from: number;
  target: number;
  offset: number;
  dropping: boolean;
  startY: number;
  slots: Slot[];
  own: Slot;
  gap: number;
};

const DROP_DURATION = 200;

const sortableList = ref<HTMLElement | null>(null);
const drag = ref<Drag | null>(null);
const announcement = ref("");
const handles = new Map<number, HTMLElement>();
let dropTimer: number | undefined;

function setHandle(id: number, element: Element | ComponentPublicInstance | null) {
  if (element instanceof HTMLElement) handles.set(id, element);
  else handles.delete(id);
}

function reorder(from: number, to: number) {
  const next = [...methods.value];
  const [moved] = next.splice(from, 1);
  if (!moved) return;

  next.splice(to, 0, moved);
  methods.value = next;
  if (from !== to) announcement.value = `${moved.name} is now at position ${to + 1}.`;
}

function startDrag(event: PointerEvent, index: number) {
  const list = sortableList.value;
  if (drag.value || event.button !== 0 || !list) return;

  const slots = Array.from(list.children).map((child) => {
    const { top, height } = child.getBoundingClientRect();
    return { top, height };
  });
  const [first, second] = slots;
  const own = slots[index];
  if (!first || !own) return;

  (event.currentTarget as HTMLElement).setPointerCapture(event.pointerId);
  drag.value = {
    from: index,
    target: index,
    offset: 0,
    dropping: false,
    startY: event.clientY,
    slots,
    own,
    gap: second ? second.top - first.top - first.height : 0,
  };
}

function moveDrag(event: PointerEvent) {
  const current = drag.value;
  const first = current?.slots[0];
  const last = current?.slots[current.slots.length - 1];
  if (!current || current.dropping || !first || !last) return;

  // The card stays inside the list.
  const highest = first.top - current.own.top;
  const lowest = last.top + last.height - current.own.top - current.own.height;
  const offset = Math.min(Math.max(event.clientY - current.startY, highest), lowest);
  const center = current.own.top + current.own.height / 2 + offset;

  current.offset = offset;
  current.target = current.slots.filter(
    (slot, index) => index !== current.from && slot.top + slot.height / 2 < center,
  ).length;
}

function endDrag(keepPosition: boolean) {
  const current = drag.value;
  if (!current || current.dropping) return;

  if (!keepPosition) current.target = current.from;

  const { from, target } = current;
  const passed =
    target > from ? current.slots.slice(from + 1, target + 1) : current.slots.slice(target, from);
  const distance = passed.reduce((sum, slot) => sum + slot.height + current.gap, 0);

  // The card glides into its slot first. Only then the list changes its order.
  current.offset = target > from ? distance : -distance;
  current.dropping = true;

  const commit = () => {
    reorder(from, target);
    drag.value = null;
  };

  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) commit();
  else dropTimer = window.setTimeout(commit, DROP_DURATION);
}

function sortableStyle(index: number) {
  const current = drag.value;
  if (!current) return undefined;
  if (index === current.from) return { transform: `translateY(${current.offset}px)` };

  const step = current.own.height + current.gap;
  if (current.from < index && index <= current.target) {
    return { transform: `translateY(${-step}px)` };
  }
  if (current.target <= index && index < current.from) {
    return { transform: `translateY(${step}px)` };
  }
  return undefined;
}

async function moveByKey(index: number, direction: -1 | 1) {
  const to = index + direction;
  const method = methods.value[index];
  if (drag.value || !method || to < 0 || to >= methods.value.length) return;

  reorder(index, to);
  await nextTick();
  handles.get(method.id)?.focus();
}

onBeforeUnmount(() => window.clearTimeout(dropTimer));

const { addSnackbar } = useSnackbar();

const buttonSizes = ["default", "small"] as const;

const error = { code: 0, detail: "This value is not valid." };

const options = [
  { id: 1, label: "Option A", value: "a" },
  { id: 2, label: "Option B", value: "b" },
  { id: 3, label: "Option C", value: "c" },
];

const actions = [
  { id: "one", label: "Pressed", isPressed: true, onClick: () => {} },
  { id: "two", label: "Default", onClick: () => {} },
  { id: "three", label: "Another", onClick: () => {} },
];
</script>

<style scoped>
.sh {
  display: flex;
  flex-direction: column;
  gap: var(--scale-size-40);
  min-height: 100vh;
  padding: var(--scale-size-24) var(--scale-size-24) var(--scale-size-48);
  font-family: var(--font-family-body);
  font-size: var(--font-size-xs);
  color: var(--color-text-primary-default);
  background: var(--color-elevation-surface-default);
}

.sh__section {
  display: flex;
  flex-direction: column;
  gap: var(--scale-size-16);
}

.sh__title {
  margin: 0;
  font-size: var(--font-size-m);
  font-weight: var(--font-weight-semibold);
}

.sh__hint {
  margin: 0;
  max-width: 80ch;
  color: var(--color-text-secondary-default);
}

.sh__scale {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(var(--scale-size-160), 1fr));
  gap: var(--scale-size-32) var(--scale-size-24);
  padding: var(--scale-size-16) 0;
}

.sh__swatch-cell {
  display: flex;
  flex-direction: column;
  gap: var(--scale-size-16);
}

.sh__swatch {
  display: grid;
  place-items: center;
  height: var(--scale-size-96);
  font-weight: var(--font-weight-medium);
  background: var(--color-elevation-surface-raised);
  border-radius: var(--border-radius-card);
}

.sh__value {
  font-size: var(--font-size-2xs);
  color: var(--color-text-secondary-default);
  word-break: break-word;
}

.sh__roles {
  display: grid;
  grid-template-columns: max-content 1fr;
  gap: var(--scale-size-8) var(--scale-size-24);
  margin: 0;
}

.sh__roles dd {
  margin: 0;
  color: var(--color-text-secondary-default);
}

.sh__samples {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(var(--scale-size-224), 1fr));
  gap: var(--scale-size-32) var(--scale-size-24);
  align-items: end;
}

.sh__figure {
  display: flex;
  flex-direction: column;
  gap: var(--scale-size-16);
  margin: 0;
  color: var(--color-text-secondary-default);
}

.sh__figure--wide {
  grid-column: span 2;
}

.sh__sample {
  display: flex;
  flex-direction: column;
  gap: var(--scale-size-4);
  padding: var(--scale-size-16);
  color: var(--color-text-primary-default);
  background: var(--color-elevation-surface-raised);
  border: 1px solid var(--color-border-secondary-default);
  border-radius: var(--border-radius-card);
}

.sh__sample span {
  color: var(--color-text-secondary-default);
}

.sh__sortable {
  display: flex;
  flex-direction: column;
  gap: var(--scale-size-8);
  max-width: 26rem;
  margin: 0;
  padding: 0;
  list-style: none;
}

.sh__sortable-item {
  position: relative;
  display: flex;
  align-items: center;
  gap: var(--scale-size-8);
  padding: var(--scale-size-12) var(--scale-size-16) var(--scale-size-12) var(--scale-size-8);
  color: var(--color-text-primary-default);
  background: var(--color-elevation-surface-raised);
  border-radius: var(--border-radius-card);
  box-shadow: var(--shadow-ring), var(--shadow-card);
  cursor: grab;
  user-select: none;
  touch-action: none;
  transition: box-shadow 150ms ease-out;
}

@media (hover: hover) {
  .sh__sortable:not(.is-sorting) .sh__sortable-item:hover {
    box-shadow: var(--shadow-ring), var(--shadow-card-hover);
  }
}

.sh__sortable.is-sorting .sh__sortable-item {
  transition:
    box-shadow 150ms ease-out,
    transform 200ms cubic-bezier(0.2, 0, 0, 1);
}

/* The dragged card follows the pointer without a delay. */
.sh__sortable.is-sorting .sh__sortable-item.is-dragged {
  z-index: 1;
  box-shadow: var(--shadow-ring), var(--shadow-dragged);
  cursor: grabbing;
  transition: box-shadow 150ms ease-out;
}

.sh__sortable-item.is-dropping {
  z-index: 1;
}

.sh__sortable-handle {
  display: flex;
  padding: var(--scale-size-4);
  color: var(--color-icon-secondary-default);
  background: none;
  border: none;
  border-radius: var(--border-radius-xs);
  cursor: inherit;
}

.sh__sortable-handle:focus-visible {
  outline: 2px solid var(--color-border-brand-default);
  outline-offset: 1px;
}

.sh__sortable-text {
  display: flex;
  flex-direction: column;
  gap: var(--scale-size-2);
}

.sh__sortable-text span {
  color: var(--color-text-secondary-default);
  font-size: var(--font-size-xs);
}

@media (prefers-reduced-motion: reduce) {
  .sh__sortable .sh__sortable-item {
    transition: none !important;
  }
}

.sh__sample--interactive {
  cursor: pointer;
  transition: box-shadow 150ms ease-out;
}

.sh__sample--bar {
  flex-direction: row;
  align-items: center;
  gap: var(--scale-size-8);
  padding: var(--scale-size-8) var(--scale-size-12);
}

.sh__sample--bar span {
  margin-right: auto;
}

.sh__sample--menu {
  gap: 0;
  padding: var(--scale-size-4);
  border-radius: var(--border-radius-m);
}

.sh__menu-item {
  padding: var(--scale-size-8) var(--scale-size-12);
  border-radius: var(--border-radius-xs);
}

.sh__sample .sh__menu-item {
  color: var(--color-text-primary-default);
}

.sh__menu-item--active {
  background: var(--color-interaction-secondary-hover);
}

.sh__sample--tooltip {
  align-self: flex-start;
  padding: var(--scale-size-12) var(--scale-size-16);
  color: var(--color-text-primary-inverse);
  background: var(--color-elevation-floating-default);
  border: none;
  border-radius: var(--border-radius-xs);
}

.sh__sample--toast {
  flex-direction: row;
  align-items: center;
  align-self: flex-start;
  gap: var(--scale-size-8);
  padding: var(--scale-size-12) var(--scale-size-16);
  color: var(--color-text-primary-inverse);
  background: var(--color-elevation-floating-default);
  border: none;
  border-radius: var(--border-radius-m);
}

.sh__backdrop {
  display: grid;
  place-items: center;
  padding: var(--scale-size-32);
  background: var(--color-elevation-backdrop-default);
  border-radius: var(--border-radius-card);
}

.sh__sample--modal {
  gap: var(--scale-size-8);
  width: 100%;
  max-width: 20rem;
}

.sh__cards :deep(.mt-card) {
  margin-bottom: var(--scale-size-24);
}

.sh__grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(var(--scale-size-256), 1fr));
  gap: var(--scale-size-16);
  align-items: start;
}

.sh__line {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--scale-size-12);
}

.sh__line--end {
  justify-content: flex-end;
  width: 100%;
}
</style>
