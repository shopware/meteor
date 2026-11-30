<template>
  <div
    ref="wrapper"
    class="mt-datepicker__wrapper wrapper"
    :class="{
      'mt-datepicker__wrapper--small': size === 'small',
      'has-error': !!error,
    }"
    @input.capture="onTextInput"
    @keydown.esc.capture="onEscape"
  >
    <mt-field-label
      class="mt-datepicker__label"
      :for="inputId"
      :has-error="hasError"
      :required="required"
      :inheritance="isInheritanceField ? (isInherited ? 'linked' : 'unlinked') : 'none'"
      :disabled="disableInheritanceToggle"
      :style="{ gridArea: 'label' }"
      @update:inheritance="onInheritanceChange"
    >
      {{ label }}
    </mt-field-label>

    <mt-help-text v-if="!!helpText" :text="helpText" :style="{ gridArea: 'help-text' }" />

    <VueDatePicker
      ref="picker"
      :model-value="dateValue"
      class="date-picker"
      :style="{ gridArea: 'input' }"
      :floating="datePickerFloating"
      :placeholder="placeholder"
      :disabled="disabled || isInherited"
      :locale="datePickerLocale"
      :week-start="WeekStart.Monday"
      :timezone="resolvedTimeZone"
      :aria-labels="datePickerAriaLabels"
      :teleport="true"
      :action-row="{ showCancel: true }"
      :auto-apply="true"
      :text-input="datePickerTextInput"
      :range="range"
      :formats="datePickerFormats"
      :input-attrs="datePickerInputAttrs"
      :time-config="datePickerTimeConfig"
      :time-picker="dateType === 'time'"
      :min-date="datePickerMinDate"
      :max-date="datePickerMaxDate"
      @update:model-value="onDateValueChange"
      @date-click="onPick"
      @range-start="onPick"
      @blur="confirmTyping"
      @closed="checkValidity"
    >
      <template #clear-icon="{ clear }">
        <!--
          It is not a submit button, so it leaves a form around the picker alone. The library
          needs the click event to keep the click from opening the calendar.
        -->
        <button
          type="button"
          class="mt-datepicker__clear-button"
          aria-label="Clear value"
          @click="clear($event)"
        >
          <mt-icon name="regular-times-s" size="var(--scale-size-10)" aria-hidden="true" />
        </button>
      </template>

      <template #input-icon>
        <mt-icon name="regular-calendar" class="regular-calendar" />
      </template>

      <template #calendar-icon>
        <mt-icon name="regular-calendar" class="regular-calendar" />
      </template>

      <template #tp-inline-arrow-up>
        <mt-icon name="regular-chevron-up-s" class="time-arrow-up-down" />
      </template>

      <template #tp-inline-arrow-down>
        <mt-icon name="regular-chevron-down-s" class="time-arrow-up-down" />
      </template>

      <template #arrow-left>
        <mt-icon name="regular-chevron-left-xs" class="month-control-arrow" />
      </template>

      <template #arrow-right>
        <mt-icon name="regular-chevron-right-xs" class="month-control-arrow" />
      </template>
    </VueDatePicker>

    <mt-field-error
      v-if="error || errorMessage"
      :id="errorId"
      :error="errorMessage || error"
      :style="{ gridArea: 'error' }"
    />

    <!-- @deprecated tag:v5 remove field-hint class -->
    <mt-field-hint
      v-if="showFieldHint() || isTimeHintVisible"
      class="mt-datepicker__hint"
      :class="{ 'field-hint': !showFieldHint() }"
      :icon="showFieldHint() ? 'solid-info-circle' : 'solid-clock'"
      :hide-icon="!!slots.hint"
      :data-testid="showFieldHint() ? undefined : 'time-zone-hint'"
      :style="{ gridArea: 'hint' }"
    >
      <slot name="hint">{{ showFieldHint() ? hint : timeZoneName }}</slot>
    </mt-field-hint>
  </div>
</template>

<script setup lang="ts">
import { computed, nextTick, onMounted, ref, useId, watch, watchEffect } from "vue";
import MtIcon from "../mt-icon/mt-icon.vue";
import MtHelpText from "../mt-help-text/mt-help-text.vue";
import MtFieldLabel from "../_internal/mt-field-label/mt-field-label.vue";
import MtFieldHint from "../_internal/mt-field-hint/mt-field-hint.vue";
import {
  VueDatePicker,
  WeekStart,
  type AriaLabelsConfig,
  type FloatingConfig,
  type FormatsConfig,
  type InputAttributesConfig,
  type TextInputConfig,
  type TimeConfig,
} from "@vuepic/vue-datepicker";
import MtFieldError from "../_internal/mt-field-error/mt-field-error.vue";
import "@vuepic/vue-datepicker/dist/main.css";
import { enUS } from "date-fns/locale/en-US";
import { isValid, parse, type Locale } from "date-fns";
import { importDateFnsLocaleModule } from "./date-fns-locale";
import {
  dateOnlyStringToEndOfDayUtcIso,
  dateOnlyStringToUtcIso,
  isDateOnlyString,
  resolveTimeZone,
  toDateOnlyString,
  toZonedDate,
} from "./date-only";
import { useConfirmedEmit, type Precision } from "./use-confirmed-emit";

// @deprecated tag:v5 remove the `wrapper` class of the root element. Keep `mt-datepicker__wrapper`,
// which the styles build on.

interface Time {
  hours: number;
  minutes: number;
}

type EmittedValue = string | Array<string | null> | null;

const ONE_MINUTE_IN_MS = 60 * 1000;

const REQUIRED_ERROR = "This field is required";

const props = withDefaults(
  defineProps<{
    /**
     * A label for your date picker field. It helps the user understand what this field is for.
     */
    label?: string | null;
    /**
     * Defines the type of the date picker.
     * Options: "date" (for selecting a date), or "datetime" (for selecting both).
     */
    dateType?: "date" | "datetime" | "time";
    /**
     * Sets the locale for the date picker.
     * This affects things like the language used for month names and weekdays.
     */
    locale?: string;
    /**
     * The format of the date picker.
     * You can use a string or a function to format the date.
     */
    format?: FormatsConfig["input"];
    /**
     * Defines the time zone for the date picker.
     * Useful for adjusting date and time according to a specific timezone.
     * Can be a name such as "Europe/Berlin" or an offset from UTC such as "+02:00". An empty
     * value stands for the time zone of the browser. A time zone that does not exist is treated
     * as "UTC".
     */
    timeZone?: string;
    /**
     * The value of the date picker. Can be a single string or an array of strings.
     * This represents the currently selected date(s).
     */
    modelValue?: string | string[] | Date | Date[] | null;
    /**
     * Placeholder text to show in the date picker input field when no date is selected.
     */
    placeholder?: string;
    /**
     * Determines if the time picker uses a 24 or a 12 hour clock. The input shows the same clock,
     * unless a custom `format` is set.
     */
    is24?: boolean;
    /**
     * Determines if the date picker field is required.
     * If true, the user must select a value before submitting the form. The picker shows the
     * error "This field is required" while the value is empty.
     *
     * @deprecated tag:v6 - the built-in error will be removed, and `required` will only mark the
     * input as required. Show your own message with `error` instead.
     */
    required?: boolean;
    /**
     * Determines if the date picker field is disabled.
     * If true, the user will not be able to interact with the field.
     */
    disabled?: boolean;
    /**
     * Enables the date range selection feature.
     * If true, the user can select a start and end date.
     */
    range?: boolean;
    /**
     * Sets the size of the datepicker.
     * Options: "small" or "default".
     */
    size?: "small" | "default";
    /**
     * An error in your business logic related to this field.
     *
     * For example: {"code": 500, "detail": "Error while saving"}
     */
    error?: { code?: number; detail?: string } | null;
    /**
     * Help text for the date picker.
     */
    helpText?: string;
    /**
     * Optional caption below the field. The `#hint` slot takes precedence when provided.
     * When set, it replaces the time zone hint that datetime pickers show by default.
     */
    hint?: string | null;
    /**
     * The minimum selectable date. Can be a Date object or an ISO string.
     * Any date before this will be disabled in the calendar.
     * A plain day such as "2024-03-20" is that day in the time zone of the picker, from its
     * first moment on.
     */
    minDate?: Date | string;
    /**
     * The increment for hours in the time picker grid.
     * Controls how many hours are skipped when navigating through the hours overlay.
     */
    hourIncrement?: number;
    /**
     * The increment for minutes in the time picker grid.
     * Controls how many minutes are skipped when navigating through the minutes overlay.
     */
    minuteIncrement?: number;
    /**
     * Enables typing directly into the input field. A typed value is emitted when the user
     * presses Enter or Tab, or leaves the field. Escape discards it.
     */
    textInput?: boolean;
    /**
     * The maximum selectable date.
     * Can be a Date object or an ISO string
     * A plain day such as "2024-03-20" is that day in the time zone of the picker, up to its
     * last moment.
     */
    maxDate?: Date | string;
    /**
     * Toggles the inheritance visualization.
     */
    isInherited?: boolean;
    /**
     * Determines if the field is inheritable.
     */
    isInheritanceField?: boolean;
    /**
     * Determines whether the inheritance toggle can be used.
     */
    disableInheritanceToggle?: boolean;
  }>(),
  {
    label: null,
    dateType: "datetime",
    locale: "de",
    format: undefined,
    timeZone: "UTC",
    modelValue: null,
    placeholder: "Y-m-d ...",
    is24: true,
    required: false,
    disabled: false,
    range: false,
    size: "default",
    error: null,
    helpText: undefined,
    hint: undefined,
    minDate: undefined,
    hourIncrement: 1,
    minuteIncrement: 1,
    textInput: false,
    maxDate: undefined,
    isInherited: false,
    isInheritanceField: false,
    disableInheritanceToggle: false,
  },
);

const emit = defineEmits<{
  (e: "update:modelValue", value: string | string[] | Array<string | null> | null): void;
  (e: "inheritance-remove"): void;
  (e: "inheritance-restore"): void;
}>();

const slots = defineSlots<{
  hint?(): void;
}>();

const showFieldHint = () =>
  !!slots.hint || (props.hint != null && String(props.hint).trim() !== "");

const onInheritanceChange = (inheritance: "linked" | "unlinked") => {
  if (inheritance === "linked") {
    emit("inheritance-restore");
    return;
  }

  emit("inheritance-remove");
};

const wrapper = ref<HTMLElement | null>(null);
const picker = ref<InstanceType<typeof VueDatePicker> | null>(null);
// @deprecated tag:v6 - give every picker an id of its own with `useId()`. All pickers share this
// id, so the label of a second picker on a page points at the input of the first one. It is kept
// until then because tests and styles select the input by `#field-id`.
const inputId = "field-id";
const errorId = useId();
const isTimeHintVisible = ref(true);

// Undefined stands for the time zone of the browser, for the library as well
const resolvedTimeZone = computed(() => resolveTimeZone(props.timeZone));

// What the hint says: the time zone the picker works in
const timeZoneName = computed(
  () => resolvedTimeZone.value ?? new Intl.DateTimeFormat().resolvedOptions().timeZone,
);

// A misspelled time zone would otherwise save UTC values without anybody noticing
watch(
  () => props.timeZone,
  (timeZone) => {
    if (timeZone && resolveTimeZone(timeZone) !== timeZone) {
      console.warn(
        `[MtDatepicker] The time zone "${timeZone}" does not exist. The picker uses "UTC" instead.`,
      );
    }
  },
  { immediate: true },
);

// @deprecated tag:v6 - remove the built-in required error. `required` will then only mark the
// input as required, and the parent shows its own message through `error`, as with other fields.
const errorMessage = ref<{ detail: string } | undefined>(undefined);

const checkValidity = () => {
  errorMessage.value = props.required && !props.modelValue ? { detail: REQUIRED_ERROR } : undefined;
};

watch(() => props.modelValue, checkValidity, { immediate: true });

const hasError = computed(() => !!(errorMessage.value || props.error));
const datePickerLocale = ref<Locale>(enUS);
let localeLoadId = 0;

async function loadDateFnsLocale(tag: string): Promise<Locale> {
  const normalized = tag.replace(/_/g, "-").trim() || "en-US";

  const lang = normalized.split("-")[0]?.toLowerCase() ?? "";
  const paths = lang && lang !== normalized ? [normalized, lang] : [normalized];

  for (const path of paths) {
    const locale = await importDateFnsLocaleModule(path);
    if (locale) {
      return locale;
    }
  }

  return enUS;
}

watch(
  () => props.locale,
  async (tag) => {
    const id = ++localeLoadId;
    const locale = await loadDateFnsLocale(tag);
    if (id === localeLoadId) {
      datePickerLocale.value = locale;
    }
  },
  { immediate: true },
);

// A 12-hour time picker comes with a 12-hour clock in the input, so both show the same time
const usesTwelveHourInput = computed(
  () => !props.is24 && !props.format && props.dateType !== "date",
);

const datePickerFormats = computed<Partial<FormatsConfig>>(() => {
  const time = usesTwelveHourInput.value ? "hh:mm aa" : "HH:mm";
  const input =
    props.format ??
    (props.dateType === "date"
      ? "yyyy/MM/dd"
      : props.dateType === "time"
        ? time
        : `yyyy/MM/dd, ${time}`);
  return { input };
});

// The library reads typed text by its digits and cannot read "AM" or "PM", so a 12-hour time
// is read here. The text is taken as a time in the time zone of the picker.
//
// The field writes AM and PM in English while it has the focus, and in the language of the
// picker when it does not. A user types what they see, so both are read.
const parseTwelveHourText = (text: string) => {
  const now = toZonedDate(Date.now(), resolvedTimeZone.value);
  const format = datePickerFormats.value.input as string;

  for (const locale of [enUS, datePickerLocale.value]) {
    const parsed = parse(text, format, now, { locale });
    if (isValid(parsed)) return parsed;
  }

  return null;
};

const datePickerTextInput = computed<boolean | Partial<TextInputConfig>>(() =>
  props.textInput && usesTwelveHourInput.value ? { format: parseTwelveHourText } : props.textInput,
);

const datePickerTimeConfig = computed<Partial<TimeConfig>>(() => ({
  enableTimePicker: props.dateType !== "date",
  is24: props.is24,
  noHoursOverlay: props.dateType === "time",
  noMinutesOverlay: props.dateType === "time",
  hoursGridIncrement: props.hourIncrement,
  minutesGridIncrement: props.minuteIncrement,
  timePickerInline: true,
}));

// The menu draws its own arrow, at the start of the input (see `.dp--menu::before`). The arrow of
// the library would be a second one, centred on the input.
const datePickerFloating = computed<Partial<FloatingConfig>>(() => ({
  placement: "bottom-start",
  arrow: false,
  offset: 3,
}));

const datePickerInputAttrs = computed<Partial<InputAttributesConfig>>(() => ({
  id: inputId,
  required: props.required,
  clearable: true,
  // The library marks the input as invalid for assistive technology when the state is `false`
  state: hasError.value ? false : undefined,
}));

// The library gives the input a fixed name for assistive technology, which would replace the label
const datePickerAriaLabels = computed<Partial<AriaLabelsConfig>>(() =>
  props.label ? { input: props.label } : {},
);

// A limit given as a plain day is that day in the time zone of the picker, like a plain day as
// value: the whole day can be picked, from its first moment for `minDate` to its last moment for
// `maxDate`. The library would read it as midnight UTC, which is the day before in a time zone
// behind UTC. Any other limit is a moment and is passed on as it is.
const datePickerMinDate = computed(() =>
  typeof props.minDate === "string"
    ? (dateOnlyStringToUtcIso(props.minDate, resolvedTimeZone.value) ?? props.minDate)
    : props.minDate,
);

const datePickerMaxDate = computed(() =>
  typeof props.maxDate === "string"
    ? (dateOnlyStringToEndOfDayUtcIso(props.maxDate, resolvedTimeZone.value) ?? props.maxDate)
    : props.maxDate,
);

// The library has no option to connect the input to the error message, so the attribute is set
// on its input directly
watchEffect(
  () => {
    const input = wrapper.value?.querySelector("input");
    if (!input) return;

    if (hasError.value) {
      input.setAttribute("aria-describedby", errorId);
    } else {
      input.removeAttribute("aria-describedby");
    }
  },
  { flush: "post" },
);

// The calendar day a date-only picker shows for a value
const toPickerDay = (value: string | Date): string | null => {
  // A plain day has no time and no place, so it is the same day in every time zone
  if (typeof value === "string" && isDateOnlyString(value)) return value;

  return toDateOnlyString(value, resolvedTimeZone.value);
};

// What the library gets for a value of a date-only picker: the first moment of its day in the
// time zone of the picker. A plain day has to become a moment of that day, and every other value
// goes the same way, so the library never holds a time of day in this mode.
const toPickerDate = (value: string | Date): Date | null => {
  const day = toPickerDay(value);
  const startOfDay = day && dateOnlyStringToUtcIso(day, resolvedTimeZone.value);

  return startOfDay ? new Date(startOfDay) : null;
};

const isTime = (value: unknown): value is Time =>
  typeof value === "object" && value !== null && "hours" in value && "minutes" in value;

const toTimeString = ({ hours, minutes }: Time) =>
  `${String(hours).padStart(2, "0")}:${String(minutes).padStart(2, "0")}`;

// The time a time-only picker shows for a value. The time written in a date and time is shown
// as it is, without moving it to a time zone. A Date object is the same moment as its ISO string,
// so it shows the same time.
const toPickerTime = (value: unknown): Time | null => {
  if (value instanceof Date) {
    return Number.isNaN(value.getTime()) ? null : toPickerTime(value.toISOString());
  }

  if (isTime(value)) return value;
  if (typeof value !== "string") return null;

  const timePart = value.includes("T") ? value.split("T")[1].split(/[Z.+-]/)[0] : value;
  const [hours, minutes] = timePart.split(":").map(Number);

  return { hours, minutes };
};

const dateValue = computed<Date | Date[] | Time | null>(() => {
  if (!props.modelValue) return null;

  if (props.dateType === "date") {
    if (Array.isArray(props.modelValue)) {
      return props.modelValue
        .map((value) => (value === null ? null : toPickerDate(value)))
        .filter((value): value is Date => value !== null);
    }

    return toPickerDate(props.modelValue);
  }

  if (props.dateType === "time") return toPickerTime(props.modelValue);

  if (Array.isArray(props.modelValue)) {
    return props.modelValue
      .filter((value): value is string | Date => value !== null)
      .map((value) => new Date(value));
  }

  return new Date(props.modelValue);
});

const updateOpacitySettings = () => {
  document.documentElement.style.setProperty(
    "--menu-border-opacity",
    props.dateType === "datetime" ? "1" : "0",
  );
  document.documentElement.style.setProperty(
    "--time-inc-dec-opacity",
    props.dateType === "time" ? "1" : "0",
  );
};

// Brings a value into a form in which two values can be compared, however they are written.
// Compared exactly, a value is the moment it stands for. Compared as shown, it is what the field
// shows of that moment, which is less: a day without its time of day, a time without its day, a
// minute without its seconds.
const toComparable = (value: unknown, precision: Precision): string => {
  const normalize = (item: unknown) => {
    if (item === null || item === undefined || item === "") return null;
    if (item instanceof Date && Number.isNaN(item.getTime())) return null;

    if (props.dateType === "time" && precision === "as-shown") {
      const time = toPickerTime(item);
      return time ? toTimeString(time) : item;
    }

    // A plain day is the first moment of that day in the time zone of the picker
    if (props.dateType === "date" && typeof item === "string" && isDateOnlyString(item)) {
      return precision === "exact" ? dateOnlyStringToUtcIso(item, resolvedTimeZone.value) : item;
    }

    const ms =
      item instanceof Date ? item.getTime() : typeof item === "string" ? Date.parse(item) : NaN;
    if (Number.isNaN(ms)) return item;

    if (precision === "exact") return new Date(ms).toISOString();
    if (props.dateType === "date") return toDateOnlyString(new Date(ms), resolvedTimeZone.value);

    return new Date(Math.floor(ms / ONE_MINUTE_IN_MS) * ONE_MINUTE_IN_MS).toISOString();
  };

  return JSON.stringify(Array.isArray(value) ? value.map(normalize) : normalize(value));
};

// What the user types counts once they confirm it with Enter or Tab, or leave the field. The
// library also reports a value more than once, for example when a typed date is confirmed and
// again when the field loses focus, and it reports the value it reads from its own text when the
// user tabs through the field. Only a value that differs from the current one is passed on.
const { emitValue, startTyping, confirmTyping, discardTyping } = useConfirmedEmit<EmittedValue>({
  modelValue: () => props.modelValue,
  toComparable,
  emit: (value) => emit("update:modelValue", value),
});

// When the user is done with what they typed is taken from the `blur` event of the library. It
// fires when the field loses the focus and whenever the calendar closes, which the library also
// does for Enter and Tab in the field and for the clear button. The clear button needs nothing
// more: the library reports the empty value like any other, in place of what was typed.
//
// Two things the library has no event for are noticed on the elements of the picker instead:
// typing and Escape.

// The library reports the value it read from a text before it reports the text itself, which is
// too late to hold that value back
const onTextInput = (event: Event) => {
  if (event.target instanceof HTMLInputElement) startTyping();
};

// Escape throws away what was typed. The library closes the calendar for Escape and for a click
// next to it alike, and a click next to it confirms what was typed, so the key is noticed
// before the library gets it.
const onEscape = () => {
  discardTyping();

  // The library still remembers the typed date and would apply it once the field loses the
  // focus. `setParsedDate` is not part of the documented interface of the library, hence the
  // check that it is there.
  const input: { setParsedDate?: (date: null) => void } | undefined =
    picker.value?.inputRef()?.value;
  input?.setParsedDate?.(null);

  // The library brings the text of the value back by itself, but not into an emptied field
  picker.value?.parseModel();
};

const onCalendarKeydown = (event: KeyboardEvent) => {
  if (event.key === "Escape") onEscape();
};

// The calendar is not inside the wrapper: the library moves it to the end of the page, into an
// element of its own, so a key pressed in the calendar never reaches the wrapper. That element
// gets the listener for Escape as well. It belongs to this picker alone, so the key is only
// noticed when it is pressed in the calendar of this picker.
watchEffect(
  (onCleanup) => {
    const calendar: unknown = picker.value?.dpWrapMenuRef()?.value;
    if (!(calendar instanceof HTMLElement)) return;

    calendar.addEventListener("keydown", onCalendarKeydown, true);
    onCleanup(() => calendar.removeEventListener("keydown", onCalendarKeydown, true));
  },
  { flush: "post" },
);

// The library reports that the user picked a day, and then the value that follows from it: at
// once for the first day of a range, and in the next tick for a single day. The mark is taken
// back in the tick after that. If the library rejects the pick, no value follows, and the mark
// must not stick to a later one.
//
// The second day of a range needs no mark. It always changes the value, and the first day has
// taken the place of what was typed already.
let isPickedByUser = false;

const onPick = async () => {
  isPickedByUser = true;

  await nextTick();
  await nextTick();
  isPickedByUser = false;
};

const toEmittedValue = (newValue: Date | Array<Date | null> | Time | null): EmittedValue => {
  if (!newValue) return null;
  if (isTime(newValue)) return toTimeString(newValue);

  const toMoment = (value: Date | null) => {
    if (value === null || Number.isNaN(value.getTime())) return null;

    // The library fills the time of day of a picked day from the previous value or from the
    // current time. A date-only picker emits the first moment of the day instead.
    if (props.dateType === "date") {
      const day = toDateOnlyString(value, resolvedTimeZone.value);
      return day && dateOnlyStringToUtcIso(day, resolvedTimeZone.value);
    }

    return new Date(value.getTime()).toISOString();
  };

  return Array.isArray(newValue) ? newValue.map(toMoment) : toMoment(newValue);
};

const onDateValueChange = (newValue: Date | Array<Date | null> | Time | null) => {
  emitValue(toEmittedValue(newValue), { chosenByUser: isPickedByUser });
};

watch(
  () => props.dateType,
  () => {
    isTimeHintVisible.value = props.dateType === "datetime";
    updateOpacitySettings();
  },
  { immediate: true },
);

onMounted(() => {
  isTimeHintVisible.value = props.dateType === "datetime";
  updateOpacitySettings();
});
</script>

<style lang="css">
:root {
  --menu-border-opacity: 1;
  --time-inc-dec-opacity: 0;
}

/* || Datepicker theme  */
.dp--theme-light {
  --dp-background-color: var(--color-background-primary-default);
  --dp-text-color: var(--color-text-primary-default);
  --dp-hover-color: var(--color-interaction-secondary-hover);
  --dp-hover-text-color: var(--color-text-primary-default);
  --dp-hover-icon-color: #959595;
  --dp-primary-color: var(--color-interaction-primary-default);
  --dp-primary-disabled-color: var(--color-background-critical-default);
  --dp-primary-text-color: var(--color-static-white);
  --dp-secondary-color: var(--color-text-primary-disabled);
  --dp-border-color: var(--color-border-primary-default);
  --dp-menu-border-color: var(--color-border-secondary-default);
  --dp-border-color-hover: var(--color-border-primary-default);
  --dp-border-color-focus: var(--color-border-primary-default);
  --dp-disabled-color: var(--color-background-tertiary-default);
  --dp-scroll-bar-background: var(--color-background-primary-default);
  --dp-scroll-bar-color: var(--color-border-secondary-default);
  --dp-success-color: #76d275;
  --dp-success-color-disabled: #a3d9b1;
  --dp-icon-color: var(--color-icon-primary-default);
  --dp-danger-color: var(--color-border-critical-default);
  --dp-marker-color: var(--color-border-critical-default);
  --dp-tooltip-color: #fafafa;
  --dp-disabled-color-text: #8e8e8e;
  --dp-highlight-color: rgba(210, 25, 189, 0.867);
  --dp-range-between-dates-background-color: var(--color-background-brand-default);
  --dp-range-between-dates-text-color: var(--color-text-primary-default);
  --dp-range-between-border-color: var(--color-background-brand-default);
}

.mt-datepicker__wrapper {
  display: grid;
  grid-template-areas:
    "label help-text"
    "input input"
    "error error"
    "hint hint";
  grid-template-columns: 1fr auto;
  align-content: start;
}

.mt-datepicker__label {
  line-height: var(--font-line-height-xs) !important;
  margin-bottom: var(--scale-size-2);
  font-size: var(--font-size-xs);
}

.dp--main {
  font-family: var(--font-family-body) !important;
}

.dp--input-wrap {
  font: inherit;
  font-weight: var(--font-weight-regular) !important;
  font-size: var(--font-size-xs) !important;
}

.dp--input {
  min-height: var(--scale-size-48);
  height: 1px;
  padding-left: var(--scale-size-16) !important;
  border-radius: var(--border-radius-xs);
  font: inherit;
  color: var(--color-text-secondary-default);
  background: var(--color-background-primary-default);
  color: var(--color-text-primary-default);

  &::placeholder {
    color: var(--color-text-secondary-default);
    opacity: 1 !important;
  }
}

.mt-datepicker__wrapper--small .dp--input {
  min-height: var(--scale-size-32);
}

.dp--input-icon {
  position: absolute;
  width: var(--scale-size-48);
  height: 96%;
  left: auto;
  right: 1px;
  text-align: center;
  border-radius: 0 3px 3px 0;
  padding: var(--scale-size-12);
  border-left: 1px solid var(--color-border-primary-default);
  background: var(--color-background-tertiary-default);
}

.dp--input-icon #meteor-icon-kit__regular-calendar {
  color: var(--color-icon-primary-default);
  width: 16.5px;
  height: var(--scale-size-18);
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
}

.dp--input-focus {
  outline: var(--scale-size-2) solid var(--color-border-brand-default);
  outline-offset: var(--scale-size-2);
}

.dp--disabled {
  background: var(--color-background-tertiary-default);
}

.dp--menu-wrapper {
  border-radius: var(--border-radius-s) !important;
  font-family: inherit;
  font-weight: inherit;
  filter: drop-shadow(0px 1px 3px #0000000f);
  filter: drop-shadow(0px 1px 3px #0000001a);
  left: 0 !important;
  overflow: visible !important;
}

.dp--calendar {
  padding-bottom: var(--scale-size-4);
}

.dp--menu {
  overflow: visible !important;
}

.dp--menu-inner,
.dp--menu-content-wrapper {
  overflow: visible !important;
}

.dp--menu::before {
  content: "";
  position: absolute;
  top: -5px;
  left: var(--scale-size-24);
  width: var(--scale-size-10);
  height: var(--scale-size-10);
  transform: rotate(45deg);
  border-top: 1px solid var(--color-border-secondary-default);
  border-left: 1px solid var(--color-border-secondary-default);
  background: var(--color-background-primary-default);
  border-top-right-radius: 3px;
  z-index: 3;
  pointer-events: none;
}

.dp--instance-calendar {
  padding: var(--scale-size-8) !important;
}

.dp--menu-inner {
  padding: 0px;
}

.no-border-bottom {
  padding-bottom: 0 !important;
}

.dp--header-wrap {
  font: inherit;
  font-weight: var(--font-weight-semibold) !important;
  font-size: var(--font-size-xs) !important;
}

.dp--month-year-select {
  color: var(--color-text-primary-default);
}

.month-control-arrow {
  color: var(--color-icon-primary-default);
}

.dp--overlay {
  border-radius: var(--border-radius-m);
  font-family: inherit;
  font-weight: var(--font-weight-regular) !important;
  font-size: var(--font-size-xs) !important;
}

.back-to-calendar svg {
  width: 1.2rem !important;
  color: var(--color-text-primary-default);
}

.dp--calendar-header {
  font: inherit;
  color: var(--color-text-primary-default);
  font-weight: var(--font-weight-medium) !important;
  font-size: var(--font-size-xs) !important;
}

.dp--calendar-header-separator {
  display: none;
}

.dp--cell-inner {
  font: inherit;
  font-size: var(--font-size-xs) !important;
  font-weight: var(--font-weight-regular) !important;
}

.dp--cell-inner:hover {
  background: var(--color-interaction-secondary-hover);
  color: var(--color-text-primary-default);
}

.dp--today {
  border: 1px solid var(--color-border-primary-default);
}

.dp--overlay-relative {
  height: auto !important;
}

.dp--menu-inner::after {
  content: "";
  display: block;
  width: 100%;
  height: 0px;
  border-top: 1px solid var(--color-border-primary-default);
  opacity: var(--menu-border-opacity);
}

.dp--flex {
  width: 100%;
  display: flex;
  flex-direction: column;
  align-items: center;
  padding-top: var(--scale-size-2);
}

.dp--time-input {
  width: 100%;
  justify-content: space-between;
  padding-left: 35px;
  padding-right: 35px;
}

.dp--time-display {
  font-family: var(--font-family-body) !important;
  font-weight: var(--font-weight-regular) !important;
  font-size: var(--font-size-xs) !important;
}

.dp--inc-dec-button-inline {
  opacity: var(--time-inc-dec-opacity, 1);
  color: var(--color-border-primary-default);
  justify-content: center;
}

.dp--inc-dec-button-inline:hover {
  opacity: 1;
  color: var(--color-icon-primary-default);
}

.dp--overlay {
  font-family: var(--font-family-body) !important;
  font-weight: var(--font-weight-regular) !important;
  font-size: var(--font-size-xs) !important;
}

.dp--overlay-container {
  font: inherit;
}

.dp--overlay-relative {
  position: relative;
  display: flex;
  align-items: center;
}

.dp--button.dp--overlay-action {
  position: absolute;
  bottom: 0;
}

.dp--button.dp--overlay-action span {
  display: none;
}

.dp--icon {
  display: none;
}

.dp--button.dp--overlay-action::before {
  content: "+";
  font: inherit;
  font-weight: var(--font-weight-light) !important;
  font-size: var(--font-size-xl) !important;
  transform: rotate(45deg);
  color: var(--color-text-secondary-default);
}

.dp--clear-btn {
  padding-right: var(--scale-size-56);
}

.mt-datepicker__clear-button {
  display: grid;
  place-items: center;
  height: var(--scale-size-32);
  aspect-ratio: 1/1;
  border-radius: var(--border-radius-button);
  outline-color: var(--color-border-brand-default);
  transition: background 0.2s cubic-bezier(0.23, 1, 0.32, 1);

  &:hover,
  &:focus-visible {
    background: var(--color-interaction-secondary-hover);
  }
}

.mt-datepicker__hint {
  margin-top: var(--scale-size-4);
}

/* The invalid state of the library only tells assistive technology about the error. How an
   error looks is defined by the has-error rule below. */
.mt-datepicker__wrapper .dp--input-invalid,
.mt-datepicker__wrapper .dp--input-invalid:hover {
  box-shadow: none;
  border-color: var(--dp-border-color);
}

.mt-datepicker__wrapper.has-error .dp--input {
  border: 1px solid var(--color-border-critical-default);
  background: var(--color-background-critical-dark);
}
</style>
