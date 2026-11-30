/**
 * Test helpers for mt-datepicker.
 *
 * Everything the tests need to know about the markup of the underlying date picker library lives
 * in this file: its roles and labels, and where it has none, its class names, ids and test ids.
 * The tests only describe what a user does and sees, so replacing the library means adjusting
 * this file, not every test.
 *
 * The helpers act the way a browser does: a click is a press that moves the focus, followed by
 * the click itself, and a key press goes to the element that has the focus. A helper that takes
 * a shortcut here hides what happens to a real user, so do not add one that only fires the last
 * event of an action.
 */
import { defineComponent, nextTick, reactive } from "vue";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/vue";
import userEvent from "@testing-library/user-event";
import { expect, vi } from "vitest";
import MtDatepicker from "./mt-datepicker.vue";

export type DatepickerProps = InstanceType<typeof MtDatepicker>["$props"];

// The same limit as `expect.poll` in vitest.config.ts, so all waits in these tests give up alike
const WAIT = { timeout: 2500 };

/* The page, the clock and the time zones */

/**
 * Removes everything a test left in the page. A picker that crashed while rendering is not
 * removed by the automatic cleanup and would otherwise break every following test.
 */
export function resetPage() {
  try {
    cleanup();
  } catch {
    // A picker that crashed can also fail to unmount. The test that rendered it has failed
    // already; what matters here is that the page is empty for the next one.
  } finally {
    document.body.innerHTML = "";
    vi.useRealTimers();
    restoreTimeZoneSupport?.();
    restoreTimeZoneSupport = undefined;
  }
}

/**
 * Sets the current date and time. The clock keeps running from there, like a real one.
 *
 * Do not use `vi.setSystemTime` on its own in these tests: it makes the clock stand still. Vue
 * ignores an event that is not later than the moment its listener was added, so with a standing
 * clock clicks and key presses get lost on their way through the picker. It then no longer
 * closes with Escape and picks wrong days when the picker and the browser are in different time
 * zones. Neither happens outside of tests.
 */
export function setCurrentTime(now: string) {
  vi.useFakeTimers({ toFake: ["Date"], shouldAdvanceTime: true });
  vi.setSystemTime(new Date(now));
}

/** A moment at which it is July 15 in some of the tested time zones and already July 16 in others */
export const AROUND_MIDNIGHT = "2024-07-15T23:30:00Z";

/**
 * Sets the time zone of the browser, which can differ from the time zone the picker is set to.
 * The test setup resets it to UTC before every test.
 */
export function setBrowserTimeZone(timeZone: string) {
  vi.stubEnv("TZ", timeZone);

  // Changing the variable has no effect in a worker thread. Without this check the tests would
  // then silently run in UTC and prove nothing about other time zones.
  const actual = new Intl.DateTimeFormat().resolvedOptions().timeZone;
  if (actual !== timeZone) {
    throw new Error(`Could not set the browser time zone to ${timeZone}, it is still ${actual}`);
  }
}

export const browserTimeZones = ["UTC", "America/Los_Angeles", "Asia/Tokyo"];

let restoreTimeZoneSupport: (() => void) | undefined;

/**
 * Makes the browser reject time zones given as an offset from UTC, such as "+02:00". Older
 * versions of Chrome, Firefox and Safari do: they only know time zones by name. `resetPage` brings
 * the support back.
 *
 * Give the picker an offset that no other test uses. Both the picker and the underlying library
 * remember time zones they have seen, and a remembered one is not asked for again.
 */
export function simulateBrowserWithoutOffsetTimeZones() {
  const RealDateTimeFormat = Intl.DateTimeFormat;
  const realToLocaleString = {
    toLocaleString: Date.prototype.toLocaleString,
    toLocaleDateString: Date.prototype.toLocaleDateString,
    toLocaleTimeString: Date.prototype.toLocaleTimeString,
  };

  const rejectOffset = (options?: Intl.DateTimeFormatOptions) => {
    const timeZone: unknown = options?.timeZone;

    if (typeof timeZone === "string" && /^[+-]\d{2}(:?\d{2})?$/.test(timeZone)) {
      throw new RangeError(`Invalid time zone specified: ${timeZone}`);
    }
  };

  // Can be called with and without `new`, like the real one
  function DateTimeFormat(locales?: Intl.LocalesArgument, options?: Intl.DateTimeFormatOptions) {
    rejectOffset(options);

    return new RealDateTimeFormat(locales, options);
  }
  DateTimeFormat.prototype = RealDateTimeFormat.prototype;
  DateTimeFormat.supportedLocalesOf =
    RealDateTimeFormat.supportedLocalesOf.bind(RealDateTimeFormat);

  Intl.DateTimeFormat = DateTimeFormat as typeof Intl.DateTimeFormat;

  for (const method of Object.keys(realToLocaleString) as Array<keyof typeof realToLocaleString>) {
    Date.prototype[method] = function (
      this: Date,
      locales?: Intl.LocalesArgument,
      options?: Intl.DateTimeFormatOptions,
    ) {
      rejectOffset(options);

      return realToLocaleString[method].call(this, locales, options);
    };
  }

  restoreTimeZoneSupport = () => {
    Intl.DateTimeFormat = RealDateTimeFormat;
    Object.assign(Date.prototype, realToLocaleString);
  };

  // Without this check a simulation that stopped working would let the tests pass for nothing
  expect(() => new Intl.DateTimeFormat("en-US", { timeZone: "+01:00" })).toThrow(RangeError);
}

/**
 * Combinations of the browser's and the picker's time zone that the value tests run in. Every
 * tested picker zone appears, with the browser ahead of and behind the picker. At
 * `AROUND_MIDNIGHT` the browser and the picker are on different days in each pair, so a value
 * taken from the browser's clock instead of the picker's shows up as a wrong day.
 *
 * The browser and the picker in the same time zone is left out: it is the case in which mixing
 * the two up goes unnoticed.
 */
export const timeZonePairs = [
  { browserTimeZone: "UTC", timeZone: "Europe/Berlin" },
  { browserTimeZone: "America/Los_Angeles", timeZone: "Asia/Tokyo" },
  { browserTimeZone: "Asia/Tokyo", timeZone: "UTC" },
  { browserTimeZone: "Asia/Tokyo", timeZone: "America/New_York" },
];

/* The picker and the user */

const OTHER_FIELD = "Other field of the form";

/**
 * Renders the picker with v-model, the way a form uses it: an emitted value is fed back as the
 * new model value.
 *
 * With `parentKeepsItsValue` the emitted value is only recorded and the model value stays what
 * it was, as with a parent that rejects a value or passes a value without listening for updates.
 *
 * With `insideForm` the picker is rendered in a form, next to another field. `onSubmit` receives
 * every attempt to submit that form. See `pressEnterInOtherField`.
 */
export function renderDatepicker(
  initialProps: DatepickerProps = {},
  {
    parentKeepsItsValue = false,
    insideForm = false,
  }: { parentKeepsItsValue?: boolean; insideForm?: boolean } = {},
) {
  const onUpdate = vi.fn();
  const onSubmit = vi.fn();
  const props = reactive<Record<string, unknown>>({ ...initialProps });
  const picker = `<MtDatepicker v-bind="props" @update:model-value="update" />`;

  const view = render(
    defineComponent({
      components: { MtDatepicker },
      setup() {
        const update = (value: unknown) => {
          if (!parentKeepsItsValue) props.modelValue = value;
          onUpdate(value);
        };

        return { props, update, onSubmit };
      },
      // The other field is a number field, so the input of the picker stays the only text box
      template: insideForm
        ? `<form @submit.prevent="onSubmit">
             <input type="number" aria-label="${OTHER_FIELD}" />
             ${picker}
           </form>`
        : picker,
    }),
  );

  return {
    ...view,
    /** Receives every value the picker emits */
    onUpdate,
    /** Receives every attempt to submit the form around the picker, see `insideForm` */
    onSubmit,
    /** All values the picker emitted so far, oldest first */
    emittedValues: () => onUpdate.mock.calls.map(([value]) => value as unknown),
    /** Changes props from the outside, like a parent component does */
    setProps: async (changes: DatepickerProps) => {
      Object.assign(props, changes);
      await nextTick();
    },
  };
}

/**
 * Presses Enter in the other field of the form the picker was rendered in with `insideForm`. In
 * a browser, Enter in a field presses the first button of the form that can submit it.
 */
export async function pressEnterInOtherField() {
  await user().click(screen.getByRole("spinbutton", { name: OTHER_FIELD }));
  await user().keyboard("{Enter}");
}

/**
 * Waits until the picker has loaded the names of its language. It loads them after it was
 * rendered and is English until then, so a test about another language has to wait for them.
 */
export async function waitForLanguage() {
  await vi.dynamicImportSettled();
  await nextTick();
}

/**
 * Moves the clock of the test forward a little. A real user never acts in the same millisecond
 * in which the picker was rendered; see `setCurrentTime` for why that matters.
 */
function letTimePass() {
  if (vi.isFakeTimers()) vi.advanceTimersByTime(10);
}

/**
 * Use this instead of `userEvent` directly. It lets time pass before and between the steps of
 * an action, as it does for a real user.
 */
export function user() {
  letTimePass();

  return userEvent.setup({ advanceTimers: letTimePass });
}

/* The input field */

export function getInput() {
  return screen.getByRole<HTMLInputElement>("combobox");
}

/**
 * The text the input shows. A value is rendered asynchronously, so wait for it:
 * `await expect.poll(getShownValue).toBe("2024/07/20")`
 */
export function getShownValue() {
  return getInput().value;
}

/**
 * How the user finishes typing: with Enter, by moving on with Tab, by clicking somewhere else on
 * the page, or not yet. Tab and a click elsewhere both leave the field, but on different paths
 * through the picker: Tab is a key press in the field, a click only takes the focus away.
 */
type Confirm = "enter" | "tab" | "click-outside" | "none";

/**
 * Types into the input like a user: click into the field, replace what is there, then confirm
 * or leave the text unconfirmed. Requires `textInput`.
 */
export async function typeValue(text: string, { confirm = "enter" }: { confirm?: Confirm } = {}) {
  await deleteText({ confirm: "none" });
  await user().type(getInput(), text, { skipClick: true });
  await confirmText(confirm);
}

/** Deletes the text in the input with the keyboard and confirms like `typeValue` */
export async function deleteText({ confirm = "enter" }: { confirm?: Confirm } = {}) {
  const input = getInput();

  if (document.activeElement !== input) {
    await user().click(input);
  }

  if (input.value !== "") {
    await user().clear(input);
  }

  await confirmText(confirm);
}

async function confirmText(confirm: Confirm) {
  if (confirm === "enter") await user().keyboard("{Enter}");
  if (confirm === "tab") await user().tab();
  if (confirm === "click-outside") await clickOutside();
}

/**
 * Clicks on the page next to the picker, as a user does to leave the field or to close the
 * calendar. Like in a browser, the press takes the focus away before the click arrives.
 */
export async function clickOutside() {
  await user().click(document.body);
}

/* The clear button */

export function getClearButton() {
  return screen.queryByRole("button", { name: "Clear value" });
}

function getExistingClearButton() {
  const button = getClearButton();
  if (!button) throw new Error("There is no clear button. Is the picker empty?");

  return button;
}

/**
 * Clicks the clear button.
 *
 * Chrome moves the focus to a clicked button. Safari, and Firefox on macOS, do not: there the
 * press only takes the focus away from the field that had it. Set `buttonTakesFocus` to false
 * to click like those.
 */
export async function clearValue({ buttonTakesFocus = true }: { buttonTakesFocus?: boolean } = {}) {
  const button = getExistingClearButton();

  if (buttonTakesFocus) {
    await user().click(button);
    return;
  }

  letTimePass();
  await fireEvent.pointerDown(button);
  await fireEvent.mouseDown(button);
  if (document.activeElement instanceof HTMLElement) document.activeElement.blur();
  await fireEvent.pointerUp(button);
  await fireEvent.mouseUp(button);
  await fireEvent.click(button);
}

/** Clears the value without the mouse: moves to the clear button with Tab and presses Enter */
export async function clearValueWithKeyboard() {
  const button = getExistingClearButton();

  for (let presses = 0; presses < 5 && document.activeElement !== button; presses++) {
    await user().tab();
  }
  if (document.activeElement !== button) {
    throw new Error("The clear button cannot be reached with Tab");
  }

  await user().keyboard("{Enter}");
}

/** Presses the right mouse button on the clear button, which is a press but not a click */
export async function rightClickClearButton() {
  await user().pointer({ keys: "[MouseRight]", target: getExistingClearButton() });
}

/**
 * Presses the mouse button on the clear button, moves the mouse off the button and releases it
 * there. That is how a user backs out of a click, and the button is not clicked.
 */
export async function pressClearButtonAndMoveAway() {
  await user().pointer([
    { keys: "[MouseLeft>]", target: getExistingClearButton() },
    { target: document.body },
    { keys: "[/MouseLeft]" },
  ]);
}

/* The calendar */

/** The calendar is a dialog for assistive technology, which is how it is found here */
function getCalendar() {
  return document.querySelector<HTMLElement>('[role="dialog"]');
}

export function isCalendarOpen() {
  return getCalendar() !== null;
}

export async function openCalendar() {
  if (isCalendarOpen()) throw new Error("The calendar is already open");

  await user().click(getInput());
  await waitFor(() => expect(isCalendarOpen()).toBe(true), WAIT);
}

export async function closeCalendar() {
  await user().keyboard("{Escape}");
  await waitFor(() => expect(isCalendarOpen()).toBe(false), WAIT);
}

/** Clicks the arrow to the next month, which uses the calendar without picking a day */
export async function showNextMonth() {
  await user().click(screen.getByRole("button", { name: "Next month" }));
}

/** Clicks a spot of the open calendar that is neither a day nor a button */
export async function clickEmptySpotInCalendar() {
  const calendar = getCalendar();
  if (!calendar) throw new Error("The calendar is not open");

  await user().click(calendar);
}

/** True if the open picker has a calendar to pick a day from */
export function hasCalendar() {
  return document.querySelector('[data-test-id="month-toggle-overlay-0"]') !== null;
}

/** Finds the cell of a day given as "yyyy-MM-dd". Fails if the calendar does not show that day. */
function getDayCell(day: string) {
  const cell = document.getElementById(`dp-${day}`);
  if (!cell) throw new Error(`The calendar does not show the day ${day}`);

  return cell;
}

/**
 * Clicks the day given as "yyyy-MM-dd". Opens the calendar first if it is closed, unless
 * `stillOpen` is set: then a closed calendar fails the test. Use it for a click that must happen
 * in the calendar the previous click left open, as the second day of a range.
 */
export async function clickDay(day: string, { stillOpen = false }: { stillOpen?: boolean } = {}) {
  if (!isCalendarOpen()) {
    if (stillOpen) throw new Error(`The calendar closed before the day ${day} could be clicked`);
    await openCalendar();
  }

  await waitFor(() => getDayCell(day), WAIT);
  await user().click(getDayCell(day));
}

export function isDayDisabled(day: string) {
  return getDayCell(day).getAttribute("aria-disabled") === "true";
}

/** True if the open calendar has the day, given as "yyyy-MM-dd", on the month it shows */
export function isDayOffered(day: string) {
  return document.getElementById(`dp-${day}`) !== null;
}

/**
 * The weeks the open calendar shows, each as its seven days given as "yyyy-MM-dd". Days of the
 * months before and after that fill up the first and the last week are included.
 */
export function getShownWeeks() {
  const calendar = getCalendar();
  if (!calendar) throw new Error("The calendar is not open");

  return Array.from(calendar.querySelectorAll('[role="row"]'))
    .map((row) =>
      Array.from(row.querySelectorAll('[role="gridcell"][id^="dp-"]')).map((cell) =>
        cell.id.replace("dp-", ""),
      ),
    )
    .filter((days) => days.length > 0);
}

/** The day the calendar marks as today, as "yyyy-MM-dd" */
export function getDayMarkedAsToday() {
  const cell = document.querySelector(".dp--today")?.closest("[id^='dp-']");

  return cell ? cell.id.replace("dp-", "") : null;
}

/** The month shown in the calendar header, for example "Mar" */
export function getShownMonth() {
  return getByTestId("month-toggle-overlay-0").textContent?.trim();
}

/** The weekday names shown above the days, for example ["Mo", "Tu", ...] */
export function getShownWeekdays() {
  return Array.from(document.querySelectorAll(".dp--calendar-header-item")).map((item) =>
    item.textContent?.trim(),
  );
}

/** Picks a month by the name shown in the month list, for example "Mar" */
export async function selectMonth(name: string) {
  await pickFromOverlay("month-toggle-overlay-0", name);
}

export async function selectYear(year: number) {
  await pickFromOverlay("year-toggle-overlay-0", String(year));
}

/* The time picker */

type TimeUnit = "hours" | "minutes";

/** True if the open picker has controls to pick a time */
export function hasTimePicker() {
  return document.querySelector('[data-test-id="hours-toggle-overlay-btn-0"]') !== null;
}

/** The time shown in the time picker, for example "08:05" */
export function getShownTime() {
  const hours = getByTestId("hours-toggle-overlay-btn-0").textContent?.trim();
  const minutes = getByTestId("minutes-toggle-overlay-btn-0").textContent?.trim();

  return `${hours}:${minutes}`;
}

/** Picks an hour or minute from its list. The value is given as shown, for example "08". */
export async function selectTime(unit: TimeUnit, value: string) {
  const toggle = `${unit}-toggle-overlay-btn-0`;

  await pickFromOverlay(toggle, value);
  await waitFor(() => expect(getByTestId(toggle).textContent?.trim()).toBe(value), WAIT);
}

/** Opens the list of hours or minutes and returns the values it offers */
export async function getTimeOptions(unit: TimeUnit) {
  await user().click(getByTestId(`${unit}-toggle-overlay-btn-0`));
  await waitFor(() => expect(document.querySelector(".dp--overlay")).not.toBeNull(), WAIT);

  return Array.from(document.querySelectorAll(".dp--overlay-cell")).map((cell) =>
    cell.textContent?.trim(),
  );
}

/** Clicks the arrow that moves the hours or minutes one step up */
export async function increaseTime(unit: TimeUnit) {
  await user().click(getByTestId(`${unit}-time-inc-btn-0`));
}

/** The switch between AM and PM, which only a 12-hour time picker has */
export function getAmPmSwitch() {
  return screen.queryByRole("button", { name: "Switch AM/PM mode" });
}

/* Internals */

function getByTestId(testId: string) {
  const element = document.querySelector<HTMLElement>(`[data-test-id="${testId}"]`);
  if (!element) throw new Error(`The picker has no element "${testId}". Is the calendar open?`);

  return element;
}

async function pickFromOverlay(toggleTestId: string, option: string) {
  await waitFor(() => getByTestId(toggleTestId), WAIT);
  await user().click(getByTestId(toggleTestId));
  await waitFor(() => expect(document.querySelector(".dp--overlay")).not.toBeNull(), WAIT);
  await user().click(getByTestId(option));
  await waitFor(() => expect(document.querySelector(".dp--overlay")).toBeNull(), WAIT);
}
