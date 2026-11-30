import { defineComponent } from "vue";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/vue";
import MtDatepicker from "./mt-datepicker.vue";
import {
  AROUND_MIDNIGHT,
  browserTimeZones,
  clearValue,
  clearValueWithKeyboard,
  clickDay,
  clickEmptySpotInCalendar,
  clickOutside,
  closeCalendar,
  deleteText,
  getAmPmSwitch,
  getClearButton,
  getDayMarkedAsToday,
  getInput,
  getShownMonth,
  getShownTime,
  getShownValue,
  getShownWeekdays,
  getShownWeeks,
  getTimeOptions,
  hasCalendar,
  hasTimePicker,
  increaseTime,
  isCalendarOpen,
  isDayDisabled,
  isDayOffered,
  openCalendar,
  pressClearButtonAndMoveAway,
  pressEnterInOtherField,
  renderDatepicker,
  resetPage,
  rightClickClearButton,
  selectMonth,
  selectTime,
  selectYear,
  setBrowserTimeZone,
  setCurrentTime,
  showNextMonth,
  simulateBrowserWithoutOffsetTimeZones,
  timeZonePairs,
  typeValue,
  user,
  waitForLanguage,
  type DatepickerProps,
} from "./mt-datepicker.test-helper";

// The tests come in three groups: the picker as a form field, the values of a date-only picker,
// and the values of a picker with date and time. They describe what a user sees and what the
// parent receives, not how the picker gets there.
//
// A check that nothing was emitted comes after the user's action has completed, and the helpers
// let the picker react before they return. Where the outcome is visible in the input, the test
// waits for it first.

beforeEach(() => {
  // A known "now" makes the month the calendar opens on predictable. It is 09:00 UTC, so a
  // "current time" that leaks into a value is visible in every tested time zone.
  setCurrentTime("2024-07-15T09:00:00Z");
});

afterEach(resetPage);

const REQUIRED_ERROR = "This field is required";

/** Keeps expected warnings out of the test output. They can still be checked on `console.warn`. */
function silenceWarnings() {
  vi.spyOn(console, "warn").mockImplementation(() => {});
}

afterEach(() => {
  vi.restoreAllMocks();
});

// The two ways to leave the field. They take different paths through the picker: Tab is a key
// press in the field, a click somewhere else only takes the focus away. A test of what happens
// when the user leaves the field has to hold for both.
const waysToLeave = [
  ["Tab", () => user().tab()],
  ["a click somewhere else", clickOutside],
] as const;

// Enter keeps the user in the field, the other two are the ways to leave it
const waysToConfirm = [
  ["presses Enter", () => user().keyboard("{Enter}")],
  ["moves on with Tab", () => user().tab()],
  ["clicks somewhere else", clickOutside],
] as const;

/**
 * The weeks a calendar whose weeks start on Monday shows for a month (1 to 12): from the Monday
 * on or before its first day to the Sunday on or after its last day, as "yyyy-MM-dd".
 */
function weeksOfMonth(year: number, month: number) {
  const DAY_IN_MS = 24 * 60 * 60 * 1000;
  const firstDay = Date.UTC(year, month - 1, 1);
  const lastDay = Date.UTC(year, month, 0);
  const daysSinceMonday = (new Date(firstDay).getUTCDay() + 6) % 7;

  const weeks: string[][] = [];
  for (let monday = firstDay - daysSinceMonday * DAY_IN_MS; monday <= lastDay; ) {
    const week = [];
    for (let i = 0; i < 7; i++, monday += DAY_IN_MS) {
      week.push(new Date(monday).toISOString().slice(0, 10));
    }
    weeks.push(week);
  }

  return weeks;
}

describe("mt-datepicker", () => {
  describe("field", () => {
    it("can be disabled", () => {
      renderDatepicker({ disabled: true });

      expect(getInput()).toBeDisabled();
    });

    it("opens the calendar when the label is clicked", async () => {
      renderDatepicker({ label: "Publish date" });

      await user().click(screen.getByText("Publish date"));

      await expect.poll(isCalendarOpen).toBe(true);
    });

    it("names the input after its label for assistive technology", () => {
      renderDatepicker({ label: "Publish date" });

      expect(getInput()).toHaveAccessibleName("Publish date");
    });

    it("shows the help text in a tooltip", async () => {
      renderDatepicker({ helpText: "Shown to customers" });

      await user().hover(screen.getByTestId("mt-help-text__icon"));

      expect(await screen.findByRole("tooltip")).toHaveTextContent("Shown to customers");
    });

    it("has no help button without a help text", () => {
      renderDatepicker();

      expect(screen.queryByTestId("mt-help-text__icon")).not.toBeInTheDocument();
    });

    it("is small only when the size is small", async () => {
      const { container, setProps } = renderDatepicker();
      expect(container.firstElementChild).not.toHaveClass("mt-datepicker__wrapper--small");

      await setProps({ size: "small" });

      expect(container.firstElementChild).toHaveClass("mt-datepicker__wrapper--small");
    });

    it.each([
      ["by default", {}, "Y-m-d ..."],
      ["when provided", { placeholder: "Stop! Hammertime!" }, "Stop! Hammertime!"],
    ])("shows the placeholder %s", (_, props, expected) => {
      renderDatepicker(props);

      expect(getInput()).toHaveAttribute("placeholder", expected);
    });

    it("marks the input as required only when it is required", async () => {
      const { setProps } = renderDatepicker({ modelValue: "2024-03-20T00:00:00.000Z" });
      expect(getInput()).not.toBeRequired();

      await setProps({ required: true });

      expect(getInput()).toBeRequired();
    });
  });

  // The hint prop and the hint slot on their own are covered by the tests below, which also check
  // what they replace
  describe("hint", () => {
    it("shows the time zone as the hint of a datetime picker", () => {
      renderDatepicker({ dateType: "datetime", timeZone: "Europe/Berlin" });

      expect(screen.getByTestId("time-zone-hint")).toHaveTextContent("Europe/Berlin");
    });

    it("shows UTC as the time zone hint by default", () => {
      renderDatepicker({ dateType: "datetime" });

      expect(screen.getByTestId("time-zone-hint")).toHaveTextContent("UTC");
    });

    it("shows UTC as the time zone hint when the time zone does not exist", () => {
      // The picker works in UTC then, so that is what the hint has to say
      silenceWarnings();
      renderDatepicker({ dateType: "datetime", timeZone: "Not/A_Zone" });

      expect(screen.getByTestId("time-zone-hint")).toHaveTextContent("UTC");
    });

    // An empty time zone stands for the time zone of the browser. The hint names the time zone
    // the picker works in, so it names that one.
    it("names the time zone of the browser in the hint when the time zone is empty", () => {
      setBrowserTimeZone("Asia/Tokyo");
      renderDatepicker({ dateType: "datetime", timeZone: "" });

      expect(screen.getByTestId("time-zone-hint")).toHaveTextContent("Asia/Tokyo");
    });

    it("replaces the time zone hint with the custom hint when one is provided", () => {
      renderDatepicker({
        dateType: "datetime",
        timeZone: "Europe/Berlin",
        hint: "Hint from prop",
      });

      expect(screen.getByText("Hint from prop")).toBeVisible();
      expect(screen.queryByTestId("time-zone-hint")).not.toBeInTheDocument();
    });

    it.each(["date", "time"] as const)(
      "shows the time zone hint of a %s picker only once it becomes a datetime picker",
      async (dateType) => {
        const { setProps } = renderDatepicker({ dateType, timeZone: "Europe/Berlin" });
        expect(screen.queryByTestId("time-zone-hint")).not.toBeInTheDocument();

        await setProps({ dateType: "datetime" });

        expect(screen.getByTestId("time-zone-hint")).toHaveTextContent("Europe/Berlin");
      },
    );

    describe("added and removed after mounting", () => {
      const Host = defineComponent({
        components: { Field: MtDatepicker },
        props: {
          showHint: { type: Boolean, default: false },
          hint: { type: String, default: null },
        },
        setup: () => ({ fieldProps: { dateType: "date" } }),
        template: `
          <Field v-bind="fieldProps" :hint="hint">
            <template v-if="showHint" #hint>
              <span data-testid="custom-hint">Original value</span>
            </template>
          </Field>
        `,
      });

      // The box around the hint. It has to go with the hint, or an empty box stays behind.
      function getHintBox() {
        const box = screen.getByTestId("custom-hint").closest(".mt-datepicker__hint");
        if (!box) throw new Error("The hint is not inside a hint box");

        return box;
      }

      it("renders a hint slot added after mounting and removes it again", async () => {
        const { rerender } = render(Host);
        expect(screen.queryByTestId("custom-hint")).not.toBeInTheDocument();

        await rerender({ showHint: true });
        expect(screen.getByTestId("custom-hint")).toBeVisible();
        const hintBox = getHintBox();

        await rerender({ showHint: false });
        expect(hintBox).not.toBeInTheDocument();
      });

      it("removes a hint slot that was present when mounting", async () => {
        const { rerender } = render(Host, { props: { showHint: true } });
        const hintBox = getHintBox();

        await rerender({ showHint: false });

        expect(hintBox).not.toBeInTheDocument();
      });

      it("falls back to the hint prop when the slot is removed", async () => {
        const { rerender } = render(Host, { props: { hint: "Hint from prop" } });

        expect(screen.getByText("Hint from prop")).toBeVisible();

        await rerender({ showHint: true });
        expect(screen.getByTestId("custom-hint")).toBeVisible();
        expect(screen.queryByText("Hint from prop")).not.toBeInTheDocument();

        await rerender({ showHint: false });
        expect(screen.getByText("Hint from prop")).toBeVisible();
      });
    });
  });

  describe("inheritance", () => {
    it("has no inheritance switch by default", () => {
      renderDatepicker({ label: "Publish date" });

      expect(screen.queryByRole("button", { name: /inheritance/ })).not.toBeInTheDocument();
    });

    it("emits inheritance-remove when the switch of an inherited picker is clicked", async () => {
      const onRemove = vi.fn();
      const onRestore = vi.fn();
      renderDatepicker({
        isInheritanceField: true,
        isInherited: true,
        "onInheritance-remove": onRemove,
        "onInheritance-restore": onRestore,
      });

      await user().click(screen.getByRole("button", { name: "Unlink inheritance" }));

      expect(onRemove).toHaveBeenCalledOnce();
      expect(onRestore).not.toHaveBeenCalled();
    });

    it("emits inheritance-restore when the switch of a picker with its own value is clicked", async () => {
      const onRemove = vi.fn();
      const onRestore = vi.fn();
      renderDatepicker({
        isInheritanceField: true,
        isInherited: false,
        "onInheritance-remove": onRemove,
        "onInheritance-restore": onRestore,
      });

      await user().click(screen.getByRole("button", { name: "Link inheritance" }));

      expect(onRestore).toHaveBeenCalledOnce();
      expect(onRemove).not.toHaveBeenCalled();
    });

    it("disables the datepicker while inherited", () => {
      renderDatepicker({ isInherited: true });

      expect(getInput()).toBeDisabled();
    });

    it("disables the inheritance switch only when asked to", async () => {
      const { setProps } = renderDatepicker({ isInheritanceField: true, isInherited: true });
      expect(screen.getByRole("button", { name: "Unlink inheritance" })).toBeEnabled();

      await setProps({ disableInheritanceToggle: true });

      expect(screen.getByRole("button", { name: "Unlink inheritance" })).toBeDisabled();
    });
  });

  describe("error", () => {
    const error = { code: 500, detail: "Error message" };

    it("shows the error, marks the field and tells assistive technology about it", () => {
      const { container } = renderDatepicker({ error });

      expect(screen.getByText("Error message")).toBeVisible();
      expect(container.firstElementChild).toHaveClass("has-error");
      expect(getInput()).toHaveAttribute("aria-invalid", "true");
      expect(getInput()).toHaveAccessibleDescription(expect.stringContaining("Error message"));
    });

    it("shows no error by default", () => {
      const { container } = renderDatepicker();

      expect(container.firstElementChild).not.toHaveClass("has-error");
      expect(getInput()).not.toHaveAttribute("aria-invalid");
      expect(getInput()).not.toHaveAttribute("aria-describedby");
    });

    it("marks the input only while the error shows", async () => {
      const { setProps } = renderDatepicker();

      await setProps({ error });
      expect(screen.getByText("Error message")).toBeVisible();
      expect(getInput()).toHaveAttribute("aria-invalid", "true");
      expect(getInput()).toHaveAccessibleDescription(expect.stringContaining("Error message"));

      await setProps({ error: null });
      expect(screen.queryByText("Error message")).not.toBeInTheDocument();
      expect(getInput()).not.toHaveAttribute("aria-invalid");
      expect(getInput()).not.toHaveAttribute("aria-describedby");
    });

    // The link to the error message is set on the input of the library by hand. It must survive
    // the library updating its input.
    it("keeps the input described by the error message when the picker changes", async () => {
      const { setProps } = renderDatepicker({ error, textInput: true });

      await setProps({ disabled: true });
      await setProps({ disabled: false, textInput: false, size: "small" });
      await setProps({ range: true, dateType: "date" });

      expect(getInput()).toHaveAttribute("aria-invalid", "true");
      expect(getInput()).toHaveAccessibleDescription(expect.stringContaining("Error message"));
    });
  });

  // @deprecated tag:v6 - the built-in required error will be removed. Then only the first test,
  // that the input is marked as required, stays.
  describe("required", () => {
    const required = { required: true, dateType: "date" } as const;
    const requiredWithValue = { ...required, modelValue: "2024-07-10T00:00:00.000Z" } as const;

    it("shows the error for an empty picker and tells assistive technology about it", () => {
      renderDatepicker(required);

      expect(screen.getByText(REQUIRED_ERROR)).toBeVisible();
      expect(getInput()).toHaveAttribute("aria-invalid", "true");
      expect(getInput()).toHaveAccessibleDescription(expect.stringContaining(REQUIRED_ERROR));
    });

    it("shows no error for a picker that has a value", async () => {
      renderDatepicker(requiredWithValue);
      await expect.poll(getShownValue).toBe("2024/07/10");

      expect(screen.queryByText(REQUIRED_ERROR)).not.toBeInTheDocument();
    });

    it("shows the error when the value is removed from the outside", async () => {
      const { setProps } = renderDatepicker(requiredWithValue);
      await expect.poll(getShownValue).toBe("2024/07/10");

      await setProps({ modelValue: null });

      expect(await screen.findByText(REQUIRED_ERROR)).toBeVisible();
    });

    it("shows the error when the value is cleared, until a value is picked again", async () => {
      renderDatepicker(requiredWithValue);
      await expect.poll(getShownValue).toBe("2024/07/10");

      await clearValue();
      expect(await screen.findByText(REQUIRED_ERROR)).toBeVisible();

      await clickDay("2024-07-20");
      await expect.poll(() => screen.queryByText(REQUIRED_ERROR)).toBeNull();
      expect(getInput()).not.toHaveAttribute("aria-invalid");
      expect(getInput()).not.toHaveAttribute("aria-describedby");
    });
  });

  describe("clearing", () => {
    it("empties the input, emits null and takes the clear button away", async () => {
      const { emittedValues } = renderDatepicker({ modelValue: "2024-03-20T14:30:00Z" });
      await expect.poll(getShownValue).toBe("2024/03/20, 14:30");

      await clearValue();

      await expect.poll(getShownValue).toBe("");
      expect(emittedValues()).toEqual([null]);
      expect(getClearButton()).not.toBeInTheDocument();
      // The picker is optional, so an empty value is not an error
      expect(screen.queryByText(REQUIRED_ERROR)).not.toBeInTheDocument();
    });

    it("emits null when a range is cleared", async () => {
      const { emittedValues } = renderDatepicker({
        range: true,
        modelValue: ["2024-03-20T14:30:00Z", "2024-03-21T14:30:00Z"],
      });
      await expect.poll(getShownValue).toBe("2024/03/20, 14:30 - 2024/03/21, 14:30");

      await clearValue();

      await expect.poll(getShownValue).toBe("");
      expect(emittedValues()).toEqual([null]);
    });

    // Clearing is not a reason to pick a new value, so it does not bring up the calendar
    describe.each([
      ["a picker without text input", { textInput: false }],
      ["a picker with text input", { textInput: true }],
    ])("of %s", (_, textInput) => {
      const withValue = {
        dateType: "date",
        modelValue: "2024-07-10T00:00:00.000Z",
        ...textInput,
      } as const;

      it.each([
        ["is clicked", () => clearValue()],
        ["is pressed with Enter", clearValueWithKeyboard],
      ])("leaves the calendar closed when the clear button %s", async (_, clear) => {
        const { emittedValues } = renderDatepicker(withValue);
        await expect.poll(getShownValue).toBe("2024/07/10");

        await clear();

        await expect.poll(getShownValue).toBe("");
        expect(emittedValues()).toEqual([null]);
        expect(isCalendarOpen()).toBe(false);
      });

      it("closes the open calendar", async () => {
        const { emittedValues } = renderDatepicker(withValue);
        await expect.poll(getShownValue).toBe("2024/07/10");
        await openCalendar();

        await clearValue();

        await expect.poll(getShownValue).toBe("");
        expect(emittedValues()).toEqual([null]);
        await expect.poll(isCalendarOpen).toBe(false);
      });
    });

    // The clear button is a button inside the form. It clears the picker and does nothing else:
    // it does not submit the form, and it is not the button that Enter presses in the fields of
    // the form.
    describe("inside a form", () => {
      const withValue = {
        dateType: "date",
        textInput: true,
        modelValue: "2024-07-10T00:00:00.000Z",
      } as const;

      it.each([
        ["is clicked", () => clearValue()],
        ["is pressed with Enter", clearValueWithKeyboard],
      ])("does not submit the form when the clear button %s", async (_, clear) => {
        const { emittedValues, onSubmit } = renderDatepicker(withValue, { insideForm: true });
        await expect.poll(getShownValue).toBe("2024/07/10");

        await clear();

        await expect.poll(getShownValue).toBe("");
        expect(emittedValues()).toEqual([null]);
        expect(onSubmit).not.toHaveBeenCalled();
      });

      it("keeps a typed date that the user confirms with Enter", async () => {
        const { emittedValues } = renderDatepicker(withValue, { insideForm: true });
        await expect.poll(getShownValue).toBe("2024/07/10");

        await typeValue("2025/01/01");

        await expect.poll(getShownValue).toBe("2025/01/01");
        expect(emittedValues()).toEqual(["2025-01-01T00:00:00.000Z"]);
      });

      it("keeps its value when the user presses Enter in another field of the form", async () => {
        const { onUpdate } = renderDatepicker(withValue, { insideForm: true });
        await expect.poll(getShownValue).toBe("2024/07/10");

        await pressEnterInOtherField();

        expect(getShownValue()).toBe("2024/07/10");
        expect(onUpdate).not.toHaveBeenCalled();
      });
    });
  });

  describe("calendar", () => {
    it("opens when the input is clicked", async () => {
      renderDatepicker();
      expect(isCalendarOpen()).toBe(false);

      await user().click(getInput());

      await expect.poll(isCalendarOpen).toBe(true);
    });

    // closeCalendar presses Escape and fails if the picker stays open
    it.each(["date", "time"] as const)(
      "opens the %s picker with Enter and closes it with Escape",
      async (dateType) => {
        renderDatepicker({ dateType });

        await user().tab();
        expect(getInput()).toHaveFocus();

        await user().keyboard("{Enter}");
        await expect.poll(isCalendarOpen).toBe(true);

        await closeCalendar();
      },
    );

    it("emits a day again when it is picked again after the value was reset from the outside", async () => {
      const { emittedValues, setProps } = renderDatepicker({
        dateType: "date",
        modelValue: "2024-07-10T00:00:00.000Z",
      });
      await clickDay("2024-07-20");
      await expect.poll(getShownValue).toBe("2024/07/20");

      await setProps({ modelValue: "2024-07-10T00:00:00.000Z" });
      await expect.poll(getShownValue).toBe("2024/07/10");
      await clickDay("2024-07-20");

      await expect.poll(getShownValue).toBe("2024/07/20");
      expect(emittedValues()).toEqual(["2024-07-20T00:00:00.000Z", "2024-07-20T00:00:00.000Z"]);
    });

    it("is removed from the page together with the picker", async () => {
      const { unmount } = renderDatepicker();
      await openCalendar();

      unmount();

      await expect.poll(isCalendarOpen).toBe(false);
    });

    it("opens on the current month when the picker is empty", async () => {
      renderDatepicker({ dateType: "date", locale: "en-US" });

      await openCalendar();

      await expect.poll(getShownMonth).toBe("Jul");
    });

    it("opens on the month of the value", async () => {
      renderDatepicker({
        dateType: "date",
        locale: "en-US",
        modelValue: "2024-03-20T00:00:00.000Z",
      });

      await openCalendar();

      await expect.poll(getShownMonth).toBe("Mar");
    });

    it("disables the days before minDate and after maxDate", async () => {
      renderDatepicker({
        dateType: "date",
        modelValue: "2024-03-20T00:00:00.000Z",
        minDate: new Date("2024-03-19T00:00:00.000Z"),
        maxDate: new Date("2024-03-21T00:00:00.000Z"),
      });

      await openCalendar();

      expect(isDayDisabled("2024-03-18")).toBe(true);
      expect(isDayDisabled("2024-03-19")).toBe(false);
      expect(isDayDisabled("2024-03-21")).toBe(false);
      expect(isDayDisabled("2024-03-22")).toBe(true);
    });

    it("ignores a click on a disabled day and closes when an enabled day is picked", async () => {
      const { emittedValues } = renderDatepicker({
        dateType: "date",
        modelValue: "2024-03-20T00:00:00.000Z",
        minDate: "2024-03-20T00:00:00.000Z",
      });

      await clickDay("2024-03-19");

      // The enabled day clicked afterwards is the only value that may arrive
      await clickDay("2024-03-21", { stillOpen: true });
      await expect.poll(isCalendarOpen).toBe(false);
      expect(emittedValues()).toEqual(["2024-03-21T00:00:00.000Z"]);
    });

    describe.each([
      // A browser in Europe with the picker left at its default time zone, the everyday case
      { browserTimeZone: "Europe/Berlin", timeZone: "UTC" },
      ...timeZonePairs,
    ])(
      "with the picker in $timeZone and the browser in $browserTimeZone",
      ({ browserTimeZone, timeZone }) => {
        beforeEach(() => {
          setBrowserTimeZone(browserTimeZone);
        });

        // The weeks start on Monday. June 2025 ends on a Monday, so its last day is alone in the
        // last week. September 2025 starts on a Monday, so no day of August is needed before it.
        // November 2024 starts and ends in the middle of a week.
        it.each([
          [2025, 6],
          [2025, 9],
          [2024, 11],
        ])("shows every day of %i-%i, in the weeks it falls in", async (year, month) => {
          renderDatepicker({
            dateType: "date",
            timeZone,
            modelValue: `${year}-${String(month).padStart(2, "0")}-15`,
          });

          await openCalendar();

          expect(getShownWeeks()).toEqual(weeksOfMonth(year, month));
        });
      },
    );
  });

  describe("language", () => {
    const march = { dateType: "date", modelValue: "2024-03-15T00:00:00.000Z" } as const;

    it.each([
      ["de", "Mär", ["Mo", "Di", "Mi", "Do", "Fr", "Sa", "So"]],
      ["fr", "mars", ["lu", "ma", "me", "je", "ve", "sa", "di"]],
      ["en-US", "Mar", ["Mo", "Tu", "We", "Th", "Fr", "Sa", "Su"]],
    ])("shows month and weekday names for the locale %s", async (locale, month, weekdays) => {
      renderDatepicker({ ...march, locale });

      await openCalendar();

      await expect.poll(getShownMonth).toBe(month);
      expect(getShownWeekdays()).toEqual(weekdays);
    });

    it("uses German by default", async () => {
      renderDatepicker(march);

      await openCalendar();

      await expect.poll(getShownMonth).toBe("Mär");
    });

    it.each([
      ["a locale written with an underscore", "de_DE", "Mär"],
      ["the language of an unknown region", "de-XX", "Mär"],
      ["English for an unknown language", "xx", "Mar"],
      ["English for an empty locale", "", "Mar"],
    ])("falls back to %s", async (_, locale, month) => {
      // Start in French: the picker is English until a locale is loaded, so a fallback to English
      // would otherwise look the same as doing nothing
      const { setProps } = renderDatepicker({ ...march, locale: "fr" });
      await openCalendar();
      await expect.poll(getShownMonth).toBe("mars");

      await setProps({ locale });

      await expect.poll(getShownMonth).toBe(month);
    });
  });

  describe("format", () => {
    it.each([
      ["date", "2024/03/20"],
      ["datetime", "2024/03/20, 13:30"],
      ["time", "13:30"],
    ] as const)("shows a %s value as %s by default", async (dateType, expected) => {
      renderDatepicker({ dateType, modelValue: "2024-03-20T13:30:00Z" });

      await expect.poll(getShownValue).toBe(expected);
    });

    it("shows and reads the value in a custom format", async () => {
      const { emittedValues } = renderDatepicker({
        dateType: "date",
        format: "dd.MM.yyyy",
        textInput: true,
        modelValue: "2024-03-20T00:00:00.000Z",
      });
      await expect.poll(getShownValue).toBe("20.03.2024");

      await typeValue("24.12.2024");

      await expect.poll(getShownValue).toBe("24.12.2024");
      expect(emittedValues()).toEqual(["2024-12-24T00:00:00.000Z"]);
    });
  });

  describe("model value", () => {
    it("shows an ISO string with an offset", async () => {
      renderDatepicker({ dateType: "datetime", modelValue: "2024-03-20T14:30:00+01:00" });

      await expect.poll(getShownValue).toBe("2024/03/20, 13:30");
    });

    it("shows a Date object", async () => {
      renderDatepicker({
        dateType: "datetime",
        modelValue: new Date("2024-03-20T14:30:00+01:00"),
      });

      await expect.poll(getShownValue).toBe("2024/03/20, 13:30");
    });

    it("shows both ends of a range", async () => {
      renderDatepicker({
        dateType: "datetime",
        range: true,
        modelValue: ["2024-03-20T14:30:00+01:00", "2024-03-21T14:30:00+01:00"],
      });

      await expect.poll(getShownValue).toBe("2024/03/20, 13:30 - 2024/03/21, 13:30");
    });

    it("shows a range that has no end yet", async () => {
      renderDatepicker({
        dateType: "datetime",
        range: true,
        modelValue: ["2024-03-20T13:30:00Z", null] as unknown as string[],
      });

      await expect.poll(getShownValue).toBe("2024/03/20, 13:30 - ");
    });

    it("follows a value that is set, changed and removed from the outside without emitting", async () => {
      const { setProps, onUpdate } = renderDatepicker({ dateType: "datetime" });

      await setProps({ modelValue: "2024-03-20T13:30:00Z" });
      await expect.poll(getShownValue).toBe("2024/03/20, 13:30");

      await setProps({ modelValue: "2025-01-02T08:05:00Z" });
      await expect.poll(getShownValue).toBe("2025/01/02, 08:05");

      await setProps({ modelValue: null });
      await expect.poll(getShownValue).toBe("");

      expect(onUpdate).not.toHaveBeenCalled();
    });

    it.each(["date", "datetime", "time"] as const)(
      "shows nothing for a value that is not a %s",
      async (dateType) => {
        const { setProps } = renderDatepicker({ dateType, modelValue: "2024-03-20T13:30:00Z" });
        await expect.poll(getShownValue).not.toBe("");

        await setProps({ modelValue: "not a date" });

        await expect.poll(getShownValue).toBe("");
      },
    );
  });

  describe("typing", () => {
    // A typed value counts once the user confirms it with Enter or by leaving the field. Until
    // then the picker emits nothing: not the unfinished text and not the finished one.
    const typable = { dateType: "date", textInput: true } as const;

    it("ignores typing by default", async () => {
      const { onUpdate } = renderDatepicker({ dateType: "date" });

      await typeValue("2025/01/01");

      await expect.poll(getShownValue).toBe("");
      expect(onUpdate).not.toHaveBeenCalled();
    });

    it("emits nothing while the user is typing", async () => {
      const { onUpdate } = renderDatepicker(typable);

      await typeValue("2025/01/01", { confirm: "none" });

      await expect.poll(getShownValue).toBe("2025/01/01");
      expect(onUpdate).not.toHaveBeenCalled();
    });

    it.each(waysToConfirm)("emits the typed date once when the user %s", async (_, confirm) => {
      const { emittedValues } = renderDatepicker(typable);
      await typeValue("2025/01/01", { confirm: "none" });

      await confirm();

      await expect.poll(getShownValue).toBe("2025/01/01");
      expect(emittedValues()).toEqual(["2025-01-01T00:00:00.000Z"]);
    });

    it("emits a date once that was typed without the mouse", async () => {
      const { emittedValues } = renderDatepicker(typable);

      await user().tab();
      expect(getInput()).toHaveFocus();
      await user().keyboard("2025/01/01");
      await user().tab();

      await expect.poll(getShownValue).toBe("2025/01/01");
      expect(emittedValues()).toEqual(["2025-01-01T00:00:00.000Z"]);
    });

    it.each([
      ["datetime", "2025/01/01, 08:05", "2025-01-01T08:05:00.000Z"],
      ["time", "08:05", "08:05"],
    ] as const)(
      "emits a typed %s once when the user confirms",
      async (dateType, typed, emitted) => {
        const { emittedValues } = renderDatepicker({ dateType, textInput: true });

        await typeValue(typed);

        await expect.poll(getShownValue).toBe(typed);
        expect(emittedValues()).toEqual([emitted]);
      },
    );

    it("emits a typed range once when the user confirms", async () => {
      const { emittedValues } = renderDatepicker({ ...typable, range: true });

      await typeValue("2024/07/20 - 2024/07/22", { confirm: "click-outside" });

      await expect.poll(getShownValue).toBe("2024/07/20 - 2024/07/22");
      expect(emittedValues()).toEqual([["2024-07-20T00:00:00.000Z", "2024-07-22T00:00:00.000Z"]]);
    });

    // The value is reported once to a parent that does not hand it back, too
    it("emits the typed date once to a parent that keeps its own value", async () => {
      const { emittedValues } = renderDatepicker(
        { ...typable, modelValue: "2024-03-20T00:00:00.000Z" },
        { parentKeepsItsValue: true },
      );
      await expect.poll(getShownValue).toBe("2024/03/20");

      await typeValue("2025/01/01");
      await clickOutside();

      // The picker shows the value of the parent again
      await expect.poll(getShownValue).toBe("2024/03/20");
      expect(emittedValues()).toEqual(["2025-01-01T00:00:00.000Z"]);
    });

    it("emits nothing when the typed date does not exist", async () => {
      const { onUpdate } = renderDatepicker(typable);

      await typeValue("2025/13/45");

      // The text was typed, it just is not a date
      await expect.poll(getShownValue).toBe("2025/13/45");
      expect(onUpdate).not.toHaveBeenCalled();

      // Leaving the field does not turn it into one
      await clickOutside();
      expect(onUpdate).not.toHaveBeenCalled();
    });

    it("replaces the value with the typed date in one step", async () => {
      const { emittedValues } = renderDatepicker({
        ...typable,
        modelValue: "2024-03-20T00:00:00.000Z",
      });
      await expect.poll(getShownValue).toBe("2024/03/20");

      await typeValue("2025/01/01");

      // Deleting the old text on the way is not a value of its own
      await expect.poll(getShownValue).toBe("2025/01/01");
      expect(emittedValues()).toEqual(["2025-01-01T00:00:00.000Z"]);
    });

    it("emits only the picked day when the user types and then picks a day in the calendar", async () => {
      const { emittedValues } = renderDatepicker(typable);
      await typeValue("2025/01/01", { confirm: "none" });

      await clickDay("2025-01-15");

      await expect.poll(getShownValue).toBe("2025/01/15");
      expect(emittedValues()).toEqual(["2025-01-15T00:00:00.000Z"]);
    });

    // A range picked in the calendar arrives the same way after typing as without: first its
    // start, then both ends
    it("emits only the picked range when the user types and then picks a range in the calendar", async () => {
      const { emittedValues } = renderDatepicker({ ...typable, range: true });
      await typeValue("2024/07/01 - 2024/07/02", { confirm: "none" });

      await clickDay("2024-07-20", { stillOpen: true });
      await expect.poll(emittedValues).toEqual([["2024-07-20T00:00:00.000Z", null]]);
      await clickDay("2024-07-22", { stillOpen: true });

      await expect.poll(getShownValue).toBe("2024/07/20 - 2024/07/22");
      expect(emittedValues()).toEqual([
        ["2024-07-20T00:00:00.000Z", null],
        ["2024-07-20T00:00:00.000Z", "2024-07-22T00:00:00.000Z"],
      ]);
    });

    // Using the calendar is not leaving the picker, and it is not throwing the text away either.
    // The typed date counts once the user leaves.
    it.each([
      ["goes to the next month", showNextMonth],
      ["clicks an empty spot of the calendar", clickEmptySpotInCalendar],
    ])(
      "emits the typed date once when the user %s and then clicks somewhere else",
      async (_, useCalendar) => {
        const { emittedValues } = renderDatepicker({
          ...typable,
          modelValue: "2024-03-20T00:00:00.000Z",
        });
        await expect.poll(getShownValue).toBe("2024/03/20");
        await typeValue("2025/01/01", { confirm: "none" });

        await useCalendar();
        await clickOutside();

        await expect.poll(emittedValues).toEqual(["2025-01-01T00:00:00.000Z"]);
        await expect.poll(getShownValue).toBe("2025/01/01");
        await expect.poll(isCalendarOpen).toBe(false);
      },
    );

    // Escape throws the change away for good: the value is back, and leaving the field
    // afterwards does not bring the change back, whichever way the user leaves.
    describe.each([
      ["date", "2024/03/20", "2025/01/01"],
      ["datetime", "2024/03/20, 10:00", "2025/01/01, 08:05"],
    ] as const)("in a %s picker, Escape", (dateType, shown, typed) => {
      const withValue = {
        dateType,
        textInput: true,
        modelValue: "2024-03-20T10:00:00.000Z",
      } as const;

      it.each(waysToLeave)(
        "discards what was typed, also when the user then leaves with %s",
        async (_, leave) => {
          const { onUpdate } = renderDatepicker(withValue);
          await expect.poll(getShownValue).toBe(shown);
          await typeValue(typed, { confirm: "none" });

          await user().keyboard("{Escape}");
          await expect.poll(getShownValue).toBe(shown);
          await leave();

          await expect.poll(getShownValue).toBe(shown);
          expect(onUpdate).not.toHaveBeenCalled();
        },
      );

      it.each(waysToLeave)(
        "keeps a value whose text was deleted, also when the user then leaves with %s",
        async (_, leave) => {
          const { onUpdate } = renderDatepicker(withValue);
          await expect.poll(getShownValue).toBe(shown);
          await deleteText({ confirm: "none" });

          await user().keyboard("{Escape}");
          await leave();

          await expect.poll(getShownValue).toBe(shown);
          expect(onUpdate).not.toHaveBeenCalled();
        },
      );
    });

    // Escape does not save, wherever in the picker the user presses it. The calendar is not
    // inside the field, so this is a case of its own.
    it("discards what was typed when Escape is pressed in the calendar", async () => {
      const { onUpdate } = renderDatepicker({
        ...typable,
        modelValue: "2024-03-20T00:00:00.000Z",
      });
      await expect.poll(getShownValue).toBe("2024/03/20");
      await typeValue("2025/01/01", { confirm: "none" });
      await showNextMonth();

      await user().keyboard("{Escape}");

      await expect.poll(isCalendarOpen).toBe(false);
      expect(onUpdate).not.toHaveBeenCalled();
      await expect.poll(getShownValue).toBe("2024/03/20");
    });

    // The press on the clear button takes the focus off the input before the click arrives. In
    // Chrome the button takes the focus, in Safari nothing does.
    it.each([
      ["takes the focus", { buttonTakesFocus: true }],
      ["does not take the focus", { buttonTakesFocus: false }],
    ])(
      "throws away what was typed when the user clicks a clear button that %s",
      async (_, click) => {
        const { emittedValues } = renderDatepicker({
          ...typable,
          modelValue: "2024-03-20T00:00:00.000Z",
        });
        await expect.poll(getShownValue).toBe("2024/03/20");
        await typeValue("2025/01/01", { confirm: "none" });

        await clearValue(click);

        await expect.poll(getShownValue).toBe("");
        expect(emittedValues()).toEqual([null]);
      },
    );

    // A press on the clear button that does not become a click clears nothing, and it must not
    // change what happens to a date typed afterwards
    it.each([
      ["right-clicked", rightClickClearButton],
      ["pressed and let go of next to it", pressClearButtonAndMoveAway],
    ])("still emits a typed date after the clear button was %s", async (_, pressWithoutClick) => {
      const { emittedValues } = renderDatepicker({
        ...typable,
        modelValue: "2024-03-20T00:00:00.000Z",
      });
      await expect.poll(getShownValue).toBe("2024/03/20");

      await pressWithoutClick();
      expect(getShownValue()).toBe("2024/03/20");
      expect(emittedValues()).toEqual([]);

      await typeValue("2025/01/01", { confirm: "click-outside" });

      await expect.poll(emittedValues).toEqual(["2025-01-01T00:00:00.000Z"]);
      await expect.poll(getShownValue).toBe("2025/01/01");
    });

    it.each(waysToConfirm)(
      "emits null once when the user deletes the text and %s",
      async (_, confirm) => {
        const { emittedValues } = renderDatepicker({
          ...typable,
          modelValue: "2024-03-20T00:00:00.000Z",
        });
        await expect.poll(getShownValue).toBe("2024/03/20");

        await deleteText({ confirm: "none" });
        expect(emittedValues()).toEqual([]);

        await confirm();
        await expect.poll(getShownValue).toBe("");
        expect(emittedValues()).toEqual([null]);
      },
    );

    // What the user types is a decision for exactly that value. The field shows a minute, so
    // typing the minute it shows takes the seconds of the value away.
    it("emits the typed minute for a value with seconds, also when the field showed that minute", async () => {
      const { emittedValues } = renderDatepicker({
        dateType: "datetime",
        textInput: true,
        modelValue: "2024-03-20T13:30:42.123Z",
      });
      await expect.poll(getShownValue).toBe("2024/03/20, 13:30");

      await typeValue("2024/03/20, 13:30");

      await expect.poll(emittedValues).toEqual(["2024-03-20T13:30:00.000Z"]);
      expect(getShownValue()).toBe("2024/03/20, 13:30");
    });

    // The arrows of the time picker change what the user is entering. The result is not lost
    // and reaches the parent when the user leaves, like the typed text itself.
    it("emits a typed date and time with the hour the user then changed with the arrows", async () => {
      const { onUpdate } = renderDatepicker({
        dateType: "datetime",
        textInput: true,
        modelValue: "2024-03-20T10:00:00.000Z",
      });
      await expect.poll(getShownValue).toBe("2024/03/20, 10:00");
      await typeValue("2025/01/01, 08:05", { confirm: "none" });

      await increaseTime("hours");
      await expect.poll(getShownValue).toBe("2025/01/01, 09:05");
      await clickOutside();

      await expect.poll(() => onUpdate.mock.lastCall?.[0]).toBe("2025-01-01T09:05:00.000Z");
      expect(getShownValue()).toBe("2025/01/01, 09:05");
    });

    it("does not emit a typed day outside minDate and maxDate", async () => {
      const { emittedValues } = renderDatepicker({
        ...typable,
        minDate: "2024-03-20T00:00:00.000Z",
        maxDate: "2024-03-25T00:00:00.000Z",
      });

      // Neither the day nor null nor a day moved inside the limits
      await typeValue("2024/03/19");
      await typeValue("2024/03/26");
      await expect.poll(getShownValue).toBe("2024/03/26");
      expect(emittedValues()).toEqual([]);

      // A day inside the limits still arrives, so the limits are what held the others back
      await typeValue("2024/03/22");
      await expect.poll(getShownValue).toBe("2024/03/22");
      expect(emittedValues()).toEqual(["2024-03-22T00:00:00.000Z"]);
    });

    // Moving through a form must not change it. The picker shows less than some values hold, a
    // minute without its seconds or a time without its day, and what it reads back from its own
    // text is not a new value.
    describe.each(waysToLeave)(
      "when the user only passes through the field with %s",
      (_, leave) => {
        it.each<[string, DatepickerProps]>([
          ["a day", { dateType: "date", modelValue: "2024-03-20T00:00:00.000Z" }],
          ["a date and time", { dateType: "datetime", modelValue: "2024-03-20T13:30:00.000Z" }],
          [
            "a date and time with seconds",
            { dateType: "datetime", modelValue: "2024-03-20T13:30:42.123Z" },
          ],
          [
            "a Date object",
            { dateType: "datetime", modelValue: new Date("2024-03-20T13:30:00.000Z") },
          ],
          ["a time", { dateType: "time", modelValue: "13:30" }],
          [
            "a time given as a date and time",
            { dateType: "time", modelValue: "2024-03-20T13:30:00.000Z" },
          ],
          [
            "a range",
            {
              dateType: "date",
              range: true,
              modelValue: ["2024-03-20T00:00:00.000Z", "2024-03-22T00:00:00.000Z"],
            },
          ],
        ])("emits nothing for %s", async (_, props) => {
          const { onUpdate } = renderDatepicker({ ...props, textInput: true });
          await expect.poll(getShownValue).not.toBe("");
          const shown = getShownValue();

          await user().click(getInput());
          await leave();

          // The same text as before. The number of spaces around the dash of a range is left out
          // of the comparison: the underlying library writes two there while the field has the
          // focus, and keeps them when the user leaves with Tab.
          await expect.poll(() => getShownValue().replace(/ +/g, " ")).toBe(shown);
          expect(onUpdate).not.toHaveBeenCalled();
        });
      },
    );
  });

  describe("time picker", () => {
    const afternoon = {
      dateType: "datetime",
      locale: "en-US",
      modelValue: "2024-03-20T13:30:00Z",
    } as const;

    const everyTwoDigitNumberBelow = (limit: number, step: number) =>
      Array.from({ length: Math.ceil(limit / step) }, (_, index) =>
        String(index * step).padStart(2, "0"),
      );

    it("is part of a datetime picker but not of a date-only picker", async () => {
      const { setProps } = renderDatepicker(afternoon);
      await openCalendar();
      expect(hasCalendar()).toBe(true);
      expect(hasTimePicker()).toBe(true);

      await setProps({ dateType: "date" });

      await expect.poll(hasTimePicker).toBe(false);
      expect(hasCalendar()).toBe(true);
    });

    it.each([
      ["every hour", "hours", {}, everyTwoDigitNumberBelow(24, 1)],
      ["every minute", "minutes", {}, everyTwoDigitNumberBelow(60, 1)],
      [
        "hours in steps of hourIncrement",
        "hours",
        { hourIncrement: 2 },
        everyTwoDigitNumberBelow(24, 2),
      ],
      [
        "minutes in steps of minuteIncrement",
        "minutes",
        { minuteIncrement: 4 },
        everyTwoDigitNumberBelow(60, 4),
      ],
    ] as const)("offers %s", async (_, unit, props, expected) => {
      renderDatepicker({ ...afternoon, ...props });
      await openCalendar();

      expect(await getTimeOptions(unit)).toEqual(expected);
    });

    it("uses a 24-hour clock by default", async () => {
      renderDatepicker(afternoon);

      await openCalendar();

      expect(getShownTime()).toBe("13:30");
      expect(getAmPmSwitch()).not.toBeInTheDocument();
    });

    it("uses a 12-hour clock with an AM/PM switch when is24 is false", async () => {
      renderDatepicker({ ...afternoon, is24: false });

      await openCalendar();

      expect(getShownTime()).toBe("01:30");
      expect(getAmPmSwitch()).toHaveTextContent("PM");
    });

    it("emits the afternoon hour picked on a 12-hour clock", async () => {
      const { emittedValues } = renderDatepicker({ ...afternoon, is24: false });
      await openCalendar();

      await selectTime("hours", "05");

      await expect.poll(emittedValues).toEqual(["2024-03-20T17:30:00.000Z"]);
    });

    // The input and the time picker show the same clock
    it.each([
      ["datetime", "2024/03/20, 01:30 PM"],
      ["time", "01:30 PM"],
    ] as const)(
      "shows a %s value on a 12-hour clock in the input when is24 is false",
      async (dateType, expected) => {
        renderDatepicker({ ...afternoon, dateType, is24: false });

        await expect.poll(getShownValue).toBe(expected);
      },
    );

    it("reads a time typed on a 12-hour clock in the time zone of the picker", async () => {
      setBrowserTimeZone("Asia/Tokyo");
      const { emittedValues } = renderDatepicker({
        dateType: "datetime",
        locale: "en-US",
        timeZone: "America/New_York",
        is24: false,
        textInput: true,
      });

      await typeValue("2025/01/01, 08:05 PM");

      // 8:05 in the evening in New York, which is 5 hours behind UTC in winter
      await expect.poll(getShownValue).toBe("2025/01/01, 08:05 PM");
      expect(emittedValues()).toEqual(["2025-01-02T01:05:00.000Z"]);
    });

    it("reads a typed 12-hour time of a time-only picker and emits it on a 24-hour clock", async () => {
      const { emittedValues } = renderDatepicker({
        dateType: "time",
        locale: "en-US",
        is24: false,
        textInput: true,
      });

      await typeValue("08:05 PM");

      await expect.poll(getShownValue).toBe("08:05 PM");
      expect(emittedValues()).toEqual(["20:05"]);
    });

    // German is the default language, and its words for AM and PM are not the English ones.
    // Whatever words the field uses for a time, the user can type a time with the same words.
    describe("in the default language", () => {
      it("reads a 12-hour date and time typed the way the field shows it", async () => {
        const { emittedValues } = renderDatepicker({
          dateType: "datetime",
          is24: false,
          textInput: true,
          modelValue: "2024-03-20T13:30:00Z",
        });
        await waitForLanguage();
        // The user clicks into the field. The month name shows that the calendar is German.
        await openCalendar();
        await expect.poll(getShownMonth).toBe("Mär");
        const shown = getShownValue();
        expect(shown).toContain("01:30");

        // The text of the field with another time, so the afternoon is written as the field does
        await typeValue(shown.replace("01:30", "08:05"));

        await expect.poll(emittedValues).toEqual(["2024-03-20T20:05:00.000Z"]);

        // Leaving the field keeps the typed time
        await clickOutside();
        await expect.poll(getShownValue).toContain("08:05");
        expect(emittedValues()).toEqual(["2024-03-20T20:05:00.000Z"]);
      });

      // Without the focus the field writes the afternoon in German
      it("reads a 12-hour date and time typed with the German word for the afternoon", async () => {
        const { emittedValues } = renderDatepicker({
          dateType: "datetime",
          is24: false,
          textInput: true,
          modelValue: "2024-03-20T13:30:00Z",
        });
        await waitForLanguage();
        await openCalendar();
        await expect.poll(getShownMonth).toBe("Mär");

        await typeValue("2024/03/20, 08:05 nachm.");

        await expect.poll(emittedValues).toEqual(["2024-03-20T20:05:00.000Z"]);
      });

      it("reads a time of which the user changed only the minutes", async () => {
        const { emittedValues } = renderDatepicker({
          dateType: "time",
          is24: false,
          textInput: true,
          modelValue: "13:30",
        });
        await waitForLanguage();
        await user().click(getInput());
        const shown = getShownValue();
        expect(shown).toContain("01:30");

        // Selects the minutes in the text and types over them
        const minutes = shown.indexOf("30");
        await user().type(getInput(), "45", {
          skipClick: true,
          initialSelectionStart: minutes,
          initialSelectionEnd: minutes + 2,
        });
        expect(getShownValue()).toBe(shown.replace("01:30", "01:45"));
        await user().keyboard("{Enter}");

        await expect.poll(emittedValues).toEqual(["13:45"]);
      });
    });

    it("keeps a custom format when is24 is false", async () => {
      renderDatepicker({ ...afternoon, is24: false, format: "dd.MM.yyyy HH:mm" });

      await expect.poll(getShownValue).toBe("20.03.2024 13:30");
    });
  });

  describe("time-only picker", () => {
    it("shows a time", async () => {
      renderDatepicker({ dateType: "time", modelValue: "14:30" });

      await expect.poll(getShownValue).toBe("14:30");
    });

    // A time-only picker shows the time written in a date and time as it is, without moving it to
    // a time zone. A Date object is the same moment as its ISO string, so it shows the same time.
    it.each([
      ["an ISO string", "2024-03-20T13:30:00.000Z"],
      ["a Date object", new Date("2024-03-20T13:30:00.000Z")],
    ])("shows the time of a date and time given as %s", async (_, modelValue) => {
      // Neither the time in the browser (22:30) nor the time in the picker's time zone (09:30)
      setBrowserTimeZone("Asia/Tokyo");
      renderDatepicker({ dateType: "time", timeZone: "America/New_York", modelValue });

      await expect.poll(getShownValue).toBe("13:30");
    });

    it("has a time picker and no calendar", async () => {
      renderDatepicker({ dateType: "time", modelValue: "14:30" });

      await openCalendar();

      expect(getShownTime()).toBe("14:30");
      expect(hasCalendar()).toBe(false);
    });

    it("emits the time with leading zeros when it is changed with the arrows", async () => {
      const { emittedValues } = renderDatepicker({ dateType: "time", modelValue: "07:05" });
      await openCalendar();

      await increaseTime("hours");
      await increaseTime("minutes");

      await expect.poll(emittedValues).toEqual(["08:05", "08:06"]);
    });

    it("emits 24-hour times even when it shows a 12-hour clock", async () => {
      const { emittedValues } = renderDatepicker({
        dateType: "time",
        is24: false,
        modelValue: "13:05",
      });
      await openCalendar();

      await increaseTime("hours");

      await expect.poll(emittedValues).toEqual(["14:05"]);
    });
  });
});

// The values of a date-only picker (dateType="date") in different time zones.
// See https://github.com/shopware/meteor/issues/1483
//
// A date-only picker has no visible time, so the emitted value must not depend on a hidden one.
// Contract: picking a day emits midnight of that day in the time zone of the picker, regardless of
// whether the day was clicked or typed, and regardless of the previous value, the current time or
// the time zone of the browser.
describe("mt-datepicker date-only values", () => {
  // What is expected in each time zone the picker can be set to
  const expectedIn: Record<string, { januaryThe15th: string; julyThe20th: string; today: string }> =
    {
      UTC: {
        // Midnight of the picked day, in winter and in summer
        januaryThe15th: "2000-01-15T00:00:00.000Z",
        julyThe20th: "2024-07-20T00:00:00.000Z",
        // The day it is at AROUND_MIDNIGHT
        today: "2024-07-15",
      },
      "Europe/Berlin": {
        januaryThe15th: "2000-01-14T23:00:00.000Z",
        julyThe20th: "2024-07-19T22:00:00.000Z",
        today: "2024-07-16",
      },
      "America/New_York": {
        januaryThe15th: "2000-01-15T05:00:00.000Z",
        julyThe20th: "2024-07-20T04:00:00.000Z",
        today: "2024-07-15",
      },
      "Asia/Tokyo": {
        januaryThe15th: "2000-01-14T15:00:00.000Z",
        julyThe20th: "2024-07-19T15:00:00.000Z",
        today: "2024-07-16",
      },
    };

  describe.each(timeZonePairs)(
    "with the picker in $timeZone and the browser in $browserTimeZone",
    ({ browserTimeZone, timeZone }) => {
      const { januaryThe15th, julyThe20th, today } = expectedIn[timeZone];
      const dateOnly = { dateType: "date", locale: "en-US", timeZone } as const;

      beforeEach(() => {
        setBrowserTimeZone(browserTimeZone);
      });

      // Neither the current time (when empty) nor the time of the previous value may leak in
      it("emits midnight of the clicked day, in an empty picker and after a value with a time", async () => {
        const { emittedValues, setProps } = renderDatepicker(dateOnly);

        await clickDay("2024-07-20");
        await expect.poll(getShownValue).toBe("2024/07/20");
        expect(emittedValues()).toEqual([julyThe20th]);

        await setProps({ modelValue: "2000-01-10T13:37:42.000Z" });
        await clickDay("2000-01-15");
        await expect.poll(getShownValue).toBe("2000/01/15");
        expect(emittedValues()).toEqual([julyThe20th, januaryThe15th]);
      });

      it("emits midnight of the typed day", async () => {
        const { emittedValues } = renderDatepicker({ ...dateOnly, textInput: true });

        await typeValue("2024/07/20");

        await expect.poll(getShownValue).toBe("2024/07/20");
        expect(emittedValues()).toEqual([julyThe20th]);
      });

      it("emits midnight for both ends of a clicked range", async () => {
        const { emittedValues } = renderDatepicker({ ...dateOnly, range: true });
        const twoDaysInMs = 2 * 24 * 60 * 60 * 1000;
        const julyThe22nd = new Date(Date.parse(julyThe20th) + twoDaysInMs).toISOString();

        // The first click emits a range without an end and leaves the calendar open
        await clickDay("2024-07-20");
        await expect.poll(emittedValues).toHaveLength(1);
        await clickDay("2024-07-22", { stillOpen: true });

        await expect.poll(getShownValue).toBe("2024/07/20 - 2024/07/22");
        expect(emittedValues()).toEqual([
          [julyThe20th, null],
          [julyThe20th, julyThe22nd],
        ]);
      });

      it("marks the current day in the time zone of the picker as today", async () => {
        setCurrentTime(AROUND_MIDNIGHT);
        renderDatepicker(dateOnly);

        await openCalendar();

        expect(getDayMarkedAsToday()).toBe(today);
      });
    },
  );

  it.each([
    // The same moment is the day before in New York and the day after in Tokyo
    ["2000-01-10T00:00:00.000Z", "America/New_York", "2000/01/09"],
    ["2000-01-10T15:00:00.000Z", "Asia/Tokyo", "2000/01/11"],
  ])("shows %s as the day it is in %s", async (modelValue, timeZone, expected) => {
    renderDatepicker({ dateType: "date", timeZone, modelValue });

    await expect.poll(getShownValue).toBe(expected);
  });

  it("shows the day in the new time zone when the time zone changes", async () => {
    const { setProps, onUpdate } = renderDatepicker({
      dateType: "date",
      timeZone: "Europe/Berlin",
      modelValue: "2000-01-10T00:00:00.000Z",
    });
    await expect.poll(getShownValue).toBe("2000/01/10");

    await setProps({ timeZone: "America/New_York" });

    await expect.poll(getShownValue).toBe("2000/01/09");
    expect(onUpdate).not.toHaveBeenCalled();
  });

  it("shows both days of a range as the days they are in the time zone", async () => {
    // 03:00 UTC is still the evening before in New York
    renderDatepicker({
      dateType: "date",
      timeZone: "America/New_York",
      range: true,
      modelValue: ["2024-07-20T03:00:00.000Z", "2024-07-22T03:00:00.000Z"],
    });

    await expect.poll(getShownValue).toBe("2024/07/19 - 2024/07/21");
  });

  describe("with a custom format function", () => {
    const dayOfMonth = (date: Date) => `Day ${date.getDate()}`;

    it("passes the shown day to the function", async () => {
      setBrowserTimeZone("America/Los_Angeles");
      renderDatepicker({
        dateType: "date",
        timeZone: "Asia/Tokyo",
        modelValue: "2000-01-10T15:00:00.000Z",
        format: (date: Date) =>
          `Year: ${date.getFullYear()}, Month: ${date.getMonth() + 1}, Day: ${date.getDate()}`,
      });

      await expect.poll(getShownValue).toBe("Year: 2000, Month: 1, Day: 11");
    });

    // How the day is written in the input has no say in which value a picked day is
    it.each([
      ["replaces a value", { modelValue: "2024-07-10T00:00:00.000Z" }],
      ["is the first value of an empty picker", {}],
    ])("emits midnight of a clicked day that %s", async (_, props) => {
      const { emittedValues } = renderDatepicker({
        dateType: "date",
        format: dayOfMonth,
        ...props,
      });

      await clickDay("2024-07-20");

      await expect.poll(emittedValues).toEqual(["2024-07-20T00:00:00.000Z"]);
      await expect.poll(getShownValue).toBe("Day 20");
    });

    it("emits midnight of the clicked day in the time zone of the picker", async () => {
      setBrowserTimeZone("Asia/Tokyo");
      const { emittedValues } = renderDatepicker({
        dateType: "date",
        timeZone: "America/New_York",
        modelValue: "2024-07-10T04:00:00.000Z",
        format: dayOfMonth,
      });
      await expect.poll(getShownValue).toBe("Day 10");

      await clickDay("2024-07-20");

      await expect.poll(emittedValues).toEqual(["2024-07-20T04:00:00.000Z"]);
      await expect.poll(getShownValue).toBe("Day 20");
    });

    it("emits midnight for both ends of a clicked range", async () => {
      const { emittedValues } = renderDatepicker({
        dateType: "date",
        range: true,
        // For a range the function gets both days. It also copes with a single day, so the
        // test fails on the emitted value and not inside the function.
        format: (dates: Date | Date[]) => [dates].flat().map(dayOfMonth).join(" to "),
      });

      await clickDay("2024-07-20");
      await expect.poll(emittedValues).toEqual([["2024-07-20T00:00:00.000Z", null]]);
      await clickDay("2024-07-22", { stillOpen: true });

      await expect.poll(emittedValues).toEqual([
        ["2024-07-20T00:00:00.000Z", null],
        ["2024-07-20T00:00:00.000Z", "2024-07-22T00:00:00.000Z"],
      ]);
      await expect.poll(getShownValue).toBe("Day 20 to Day 22");
    });
  });

  // The value is midnight of a day, but a parent can hand in any moment of that day. Clicking a
  // day is a decision for that day and emits its midnight, also when the picker shows that day
  // already. Looking at the value is not a decision and emits nothing.
  describe("with a value that has a time of day", () => {
    const withTimeOfDay = { dateType: "date", modelValue: "2024-07-10T13:37:42.000Z" } as const;

    it("emits midnight when the day it shows is clicked", async () => {
      const { emittedValues } = renderDatepicker(withTimeOfDay);
      await expect.poll(getShownValue).toBe("2024/07/10");

      await clickDay("2024-07-10");

      await expect.poll(emittedValues).toEqual(["2024-07-10T00:00:00.000Z"]);
      await expect.poll(getShownValue).toBe("2024/07/10");
    });

    it.each(waysToLeave)(
      "emits nothing when the user only passes through the field with %s",
      async (_, leave) => {
        const { onUpdate } = renderDatepicker({ ...withTimeOfDay, textInput: true });
        await expect.poll(getShownValue).toBe("2024/07/10");

        await user().click(getInput());
        await leave();

        await expect.poll(getShownValue).toBe("2024/07/10");
        expect(onUpdate).not.toHaveBeenCalled();
      },
    );

    // Typing a day is a decision for that day, as clicking it is
    it.each(waysToConfirm)(
      "emits midnight when the user types the day it shows and %s",
      async (_, confirm) => {
        const { emittedValues } = renderDatepicker({ ...withTimeOfDay, textInput: true });
        await expect.poll(getShownValue).toBe("2024/07/10");

        await typeValue("2024/07/10", { confirm: "none" });
        await confirm();

        await expect.poll(emittedValues).toEqual(["2024-07-10T00:00:00.000Z"]);
        expect(getShownValue()).toBe("2024/07/10");
      },
    );

    it.each([
      ["Escape", closeCalendar],
      ["a click somewhere else", clickOutside],
    ])("emits nothing when the calendar is opened and closed with %s", async (_, close) => {
      const { onUpdate } = renderDatepicker(withTimeOfDay);
      await expect.poll(getShownValue).toBe("2024/07/10");

      await openCalendar();
      await close();

      await expect.poll(isCalendarOpen).toBe(false);
      expect(getShownValue()).toBe("2024/07/10");
      expect(onUpdate).not.toHaveBeenCalled();
    });

    describe("at both ends of a range", () => {
      const rangeWithTimesOfDay: DatepickerProps = {
        dateType: "date",
        range: true,
        modelValue: ["2024-07-10T13:37:42.000Z", "2024-07-12T13:37:42.000Z"],
      };

      it("emits midnight for both ends when the days it shows are clicked", async () => {
        const { emittedValues } = renderDatepicker(rangeWithTimesOfDay);
        await expect.poll(getShownValue).toBe("2024/07/10 - 2024/07/12");

        await clickDay("2024-07-10");
        await expect.poll(emittedValues).toHaveLength(1);
        await clickDay("2024-07-12", { stillOpen: true });

        await expect.poll(getShownValue).toBe("2024/07/10 - 2024/07/12");
        expect(emittedValues()).toEqual([
          ["2024-07-10T00:00:00.000Z", null],
          ["2024-07-10T00:00:00.000Z", "2024-07-12T00:00:00.000Z"],
        ]);
      });

      it.each(waysToLeave)(
        "emits nothing when the user only passes through the field with %s",
        async (_, leave) => {
          const { onUpdate } = renderDatepicker({ ...rangeWithTimesOfDay, textInput: true });
          await expect.poll(getShownValue).toBe("2024/07/10 - 2024/07/12");

          await user().click(getInput());
          await leave();

          expect(onUpdate).not.toHaveBeenCalled();
        },
      );
    });
  });

  it("emits midnight in the new time zone when the shown day is clicked after the time zone changed", async () => {
    // Midnight of July 10 in Berlin, which is 18:00 on July 9 in New York
    const { emittedValues, setProps } = renderDatepicker({
      dateType: "date",
      timeZone: "Europe/Berlin",
      modelValue: "2024-07-09T22:00:00.000Z",
    });
    await expect.poll(getShownValue).toBe("2024/07/10");
    await setProps({ timeZone: "America/New_York" });
    await expect.poll(getShownValue).toBe("2024/07/09");

    await clickDay("2024-07-09");

    // Midnight of July 9 in New York, which is 4 hours behind UTC in summer
    await expect.poll(emittedValues).toEqual(["2024-07-09T04:00:00.000Z"]);
    await expect.poll(getShownValue).toBe("2024/07/09");
  });

  // Clicking a day is one decision. It does not turn what the picker reports afterwards into
  // decisions too.
  it("emits nothing when the user passes through the field after a click, also when the value got a time of day meanwhile", async () => {
    const { emittedValues, setProps } = renderDatepicker({
      dateType: "date",
      textInput: true,
      modelValue: "2024-07-10T00:00:00.000Z",
    });
    await clickDay("2024-07-20");
    await expect.poll(emittedValues).toEqual(["2024-07-20T00:00:00.000Z"]);

    // The parent replaces the value, for example with what the server saved
    await setProps({ modelValue: "2024-07-20T13:37:42.000Z" });
    await user().click(getInput());
    await user().tab();

    expect(getShownValue()).toBe("2024/07/20");
    expect(emittedValues()).toEqual(["2024-07-20T00:00:00.000Z"]);
  });

  it("emits nothing when the day that is the value already is clicked", async () => {
    const { onUpdate } = renderDatepicker({
      dateType: "date",
      modelValue: "2024-07-10T00:00:00.000Z",
    });
    await expect.poll(getShownValue).toBe("2024/07/10");

    await clickDay("2024-07-10");

    await expect.poll(isCalendarOpen).toBe(false);
    expect(getShownValue()).toBe("2024/07/10");
    expect(onUpdate).not.toHaveBeenCalled();
  });

  // The picker hands the limits to the library as days on the clock of the browser
  it.each(browserTimeZones)(
    "applies minDate and maxDate to the day they fall on in the time zone, with the browser in %s",
    async (browserTimeZone) => {
      setBrowserTimeZone(browserTimeZone);
      // Both limits are midnight in Europe/Berlin: March 20 and March 22
      renderDatepicker({
        dateType: "date",
        timeZone: "Europe/Berlin",
        modelValue: "2024-03-20T23:00:00.000Z",
        minDate: "2024-03-19T23:00:00.000Z",
        maxDate: "2024-03-21T23:00:00.000Z",
      });

      await openCalendar();

      expect(isDayDisabled("2024-03-19")).toBe(true);
      expect(isDayDisabled("2024-03-20")).toBe(false);
      expect(isDayDisabled("2024-03-22")).toBe(false);
      expect(isDayDisabled("2024-03-23")).toBe(true);
    },
  );

  describe("with a time zone that does not exist", () => {
    const unknownTimeZone = { dateType: "date", timeZone: "Not/A_Zone" } as const;

    beforeEach(() => {
      // Far from UTC, so falling back to UTC and falling back to the browser are told apart
      setBrowserTimeZone("Asia/Tokyo");
      silenceWarnings();
    });

    it("warns once that it uses UTC instead", () => {
      renderDatepicker(unknownTimeZone);

      expect(console.warn).toHaveBeenCalledOnce();
      expect(console.warn).toHaveBeenCalledWith(expect.stringContaining('"Not/A_Zone"'));
      expect(console.warn).toHaveBeenCalledWith(expect.stringContaining('"UTC"'));
    });

    it("shows the value as its day in UTC", async () => {
      renderDatepicker({ ...unknownTimeZone, modelValue: "2000-01-10T23:00:00.000Z" });

      await expect.poll(getShownValue).toBe("2000/01/10");
    });

    it("emits midnight UTC of the clicked day", async () => {
      const { emittedValues } = renderDatepicker(unknownTimeZone);

      await clickDay("2024-07-20");

      await expect.poll(getShownValue).toBe("2024/07/20");
      expect(emittedValues()).toEqual(["2024-07-20T00:00:00.000Z"]);
    });
  });

  // An empty time zone, for example of a user who has none in their profile, means the time
  // zone of the browser. It is not an unknown time zone, so there is nothing to warn about.
  describe("with an empty time zone", () => {
    const emptyTimeZone = { dateType: "date", timeZone: "" } as const;

    beforeEach(() => {
      // Far from UTC, so the time zone of the browser and UTC are told apart
      setBrowserTimeZone("Asia/Tokyo");
    });

    it("shows the value as its day in the time zone of the browser", async () => {
      // 01:30 on March 21 in Tokyo
      renderDatepicker({ ...emptyTimeZone, modelValue: "2024-03-20T16:30:00.000Z" });

      await expect.poll(getShownValue).toBe("2024/03/21");
    });

    it("emits midnight of the clicked day in the time zone of the browser", async () => {
      const { emittedValues } = renderDatepicker(emptyTimeZone);

      await clickDay("2024-07-20");

      await expect.poll(emittedValues).toEqual(["2024-07-19T15:00:00.000Z"]);
      await expect.poll(getShownValue).toBe("2024/07/20");
    });
  });

  // A time zone can be given as an offset from UTC. Older browsers only know time zones by name
  // and reject an offset, but it is a valid time zone and the picker has to work in it there too.
  describe("with a time zone given as an offset, in a browser that only knows names", () => {
    // An offset that no other test uses, see simulateBrowserWithoutOffsetTimeZones
    const offsetTimeZone = { dateType: "date", timeZone: "+02:00" } as const;

    beforeEach(() => {
      setBrowserTimeZone("Asia/Tokyo");
      silenceWarnings();
      simulateBrowserWithoutOffsetTimeZones();
    });

    it("shows the value as its day at that offset", async () => {
      // 01:00 on March 21 at two hours ahead of UTC
      renderDatepicker({ ...offsetTimeZone, modelValue: "2024-03-20T23:00:00.000Z" });

      await expect.poll(getShownValue).toBe("2024/03/21");
    });

    it("emits midnight of the clicked day at that offset", async () => {
      const { emittedValues } = renderDatepicker(offsetTimeZone);

      await clickDay("2024-07-20");

      await expect.poll(emittedValues).toEqual(["2024-07-19T22:00:00.000Z"]);
      await expect.poll(getShownValue).toBe("2024/07/20");
    });
  });

  // On these days the clocks skip midnight in the time zone of the picker: the day starts at
  // 01:00. The day is still that day, whether the value is the plain day or its first moment,
  // and wherever the browser is.
  describe.each([
    { timeZone: "Africa/Cairo", day: "2024-04-26", firstMoment: "2024-04-25T22:00:00.000Z" },
    { timeZone: "Asia/Beirut", day: "2024-03-31", firstMoment: "2024-03-30T22:00:00.000Z" },
    { timeZone: "Atlantic/Azores", day: "2024-03-31", firstMoment: "2024-03-31T01:00:00.000Z" },
    { timeZone: "America/Santiago", day: "2024-09-08", firstMoment: "2024-09-08T04:00:00.000Z" },
  ])("on $day, which has no midnight in $timeZone", ({ timeZone, day, firstMoment }) => {
    describe.each(browserTimeZones)("with the browser in %s", (browserTimeZone) => {
      beforeEach(() => {
        setBrowserTimeZone(browserTimeZone);
      });

      it.each([
        ["the plain day", day],
        ["the first moment of the day", firstMoment],
      ])("shows the day for a value that is %s", async (_, modelValue) => {
        renderDatepicker({ dateType: "date", timeZone, modelValue });

        await expect.poll(getShownValue).toBe(day.replace(/-/g, "/"));
      });
    });
  });

  // April 26, 2024 has no midnight in Cairo, see above. What the user does with such a day in
  // the picker is described twice, with the same expectations: for a browser in which it works,
  // and for a browser in which the underlying library gets in the way.
  const cairo = { dateType: "date", timeZone: "Africa/Cairo" } as const;
  const firstMomentOfThe26th = "2024-04-25T22:00:00.000Z";

  // In each test the line that fails in the second browser is marked. Everything before it works
  // in both browsers.
  function describePickingADayWithoutMidnight(test: typeof it | typeof it.fails) {
    test("offers the day in the calendar and emits its first moment when it is clicked", async () => {
      // 00:00 on April 11 in Cairo, so the calendar opens on April
      const { emittedValues } = renderDatepicker({ ...cairo, modelValue: "2024-04-10T22:00:00Z" });
      await expect.poll(getShownValue).toBe("2024/04/11");
      await openCalendar();

      // Known limit: the calendar has two cells for the 25th and none for the 26th
      expect(isDayOffered("2024-04-26")).toBe(true);
      await clickDay("2024-04-26");

      await expect.poll(emittedValues).toEqual([firstMomentOfThe26th]);
      await expect.poll(getShownValue).toBe("2024/04/26");
    });

    test("emits the first moment of the day when it is typed", async () => {
      const { emittedValues } = renderDatepicker({ ...cairo, textInput: true });

      await typeValue("2024/04/26");

      await expect.poll(emittedValues).toHaveLength(1);
      // Known limit: the typed day is read as the 25th
      expect(emittedValues()).toEqual([firstMomentOfThe26th]);
      await expect.poll(getShownValue).toBe("2024/04/26");
    });

    test("emits nothing when the user only passes through the field", async () => {
      const { onUpdate } = renderDatepicker({
        ...cairo,
        textInput: true,
        modelValue: firstMomentOfThe26th,
      });
      await expect.poll(getShownValue).toBe("2024/04/26");

      await user().click(getInput());
      await user().tab();

      // Known limit: the text the field shows for the day is read as the 25th, which is emitted
      expect(onUpdate).not.toHaveBeenCalled();
      await expect.poll(getShownValue).toBe("2024/04/26");
    });
  }

  describe("on a day without midnight, with the browser east of the picker", () => {
    beforeEach(() => {
      setBrowserTimeZone("Asia/Tokyo");
    });

    describePickingADayWithoutMidnight(it);
  });

  // The three tests marked as failing here are expected to fail, and the run is green while they
  // do.
  //
  // The cause is in the underlying library (@vuepic/vue-datepicker 12.1.0): with the browser in a
  // time zone west of the picker's, it reads a day whose midnight is skipped as the day before.
  // Its calendar then has two cells for the day before and none for the day, and it reads the
  // typed day, and the text it shows for the day, as the day before. The picker cannot repair
  // that from the outside.
  //
  // The tests keep the expectations a user has. When one of them starts to pass, for example
  // after an update of the library or of @date-fns/tz, vitest reports it as a failure of the
  // marker. Remove the marker then: pass `it` instead of `it.fails`.
  describe("known limit of the underlying library: on a day without midnight, with the browser west of the picker", () => {
    beforeEach(() => {
      setBrowserTimeZone("UTC");
    });

    // What works here too. The marked tests go one step further than these, so a marked test
    // that fails earlier than at its marked line shows up here, where it is not expected.
    it("shows the day and opens the calendar on its month, with the days next to it", async () => {
      renderDatepicker({ ...cairo, modelValue: firstMomentOfThe26th });
      await expect.poll(getShownValue).toBe("2024/04/26");

      await openCalendar();

      expect(isDayOffered("2024-04-25")).toBe(true);
      expect(isDayOffered("2024-04-27")).toBe(true);
    });

    it("emits one value for a typed day", async () => {
      const { emittedValues } = renderDatepicker({ ...cairo, textInput: true });

      await typeValue("2024/04/26");

      await expect.poll(emittedValues).toHaveLength(1);
    });

    describePickingADayWithoutMidnight(it.fails);
  });

  // A day without a time is the same day everywhere. Read as midnight UTC, it would be the day
  // before in a time zone behind UTC.
  describe.each([
    // Midnight of January 20 in each time zone
    { timeZone: "America/New_York", januaryThe20th: "2000-01-20T05:00:00.000Z" },
    { timeZone: "Asia/Tokyo", januaryThe20th: "2000-01-19T15:00:00.000Z" },
  ])("with a plain day as value and the picker in $timeZone", ({ timeZone, januaryThe20th }) => {
    const plainDayValue = {
      dateType: "date",
      timeZone,
      textInput: true,
      modelValue: "2000-01-15",
    } as const;

    it("shows that day", async () => {
      renderDatepicker(plainDayValue);

      await expect.poll(getShownValue).toBe("2000/01/15");
    });

    it.each(waysToLeave)(
      "emits nothing when the user only passes through the field with %s",
      async (_, leave) => {
        const { onUpdate } = renderDatepicker(plainDayValue);
        await expect.poll(getShownValue).toBe("2000/01/15");

        await user().click(getInput());
        await leave();

        await expect.poll(getShownValue).toBe("2000/01/15");
        expect(onUpdate).not.toHaveBeenCalled();
      },
    );

    it("emits midnight of a clicked day in the time zone", async () => {
      const { emittedValues } = renderDatepicker(plainDayValue);

      await clickDay("2000-01-20");

      await expect.poll(getShownValue).toBe("2000/01/20");
      expect(emittedValues()).toEqual([januaryThe20th]);
    });

    // A plain day is exactly that day, with no time of day to take away. Deciding for the day
    // the picker shows, by clicking or by typing it, changes nothing, so the parent keeps its
    // plain day.
    it("emits nothing when the day it shows is clicked", async () => {
      const { onUpdate } = renderDatepicker(plainDayValue);
      await expect.poll(getShownValue).toBe("2000/01/15");

      await clickDay("2000-01-15");

      await expect.poll(isCalendarOpen).toBe(false);
      expect(getShownValue()).toBe("2000/01/15");
      expect(onUpdate).not.toHaveBeenCalled();
    });

    it("emits nothing when the day it shows is typed and confirmed", async () => {
      const { onUpdate } = renderDatepicker(plainDayValue);
      await expect.poll(getShownValue).toBe("2000/01/15");

      await typeValue("2000/01/15");
      await clickOutside();

      expect(getShownValue()).toBe("2000/01/15");
      expect(onUpdate).not.toHaveBeenCalled();
    });
  });

  // A limit given as a plain day is that day in every time zone, like a plain day as value. Read
  // as midnight UTC, both limits would be a day early in a time zone behind UTC.
  describe.each([
    // Midnight of March 20 and of March 25 in each time zone
    {
      timeZone: "America/New_York",
      firstDay: "2024-03-20T04:00:00.000Z",
      lastDay: "2024-03-25T04:00:00.000Z",
    },
    {
      timeZone: "Asia/Tokyo",
      firstDay: "2024-03-19T15:00:00.000Z",
      lastDay: "2024-03-24T15:00:00.000Z",
    },
    { timeZone: "UTC", firstDay: "2024-03-20T00:00:00.000Z", lastDay: "2024-03-25T00:00:00.000Z" },
  ])(
    "with plain days as minDate and maxDate and the picker in $timeZone",
    ({ timeZone, firstDay, lastDay }) => {
      const limited = {
        dateType: "date",
        timeZone,
        minDate: "2024-03-20",
        maxDate: "2024-03-25",
      } as const;

      it.each([
        ["minDate is the first day", "2024-03-19", "2024-03-20"],
        ["maxDate is the last day", "2024-03-26", "2024-03-25"],
      ])("%s that can be picked in the calendar", async (_, dayOutside, dayOfTheLimit) => {
        renderDatepicker({ ...limited, modelValue: "2024-03-22" });

        await openCalendar();

        expect(isDayDisabled(dayOutside)).toBe(true);
        expect(isDayDisabled(dayOfTheLimit)).toBe(false);
      });

      it("reads the typed days from minDate to maxDate and no others", async () => {
        const { emittedValues } = renderDatepicker({ ...limited, textInput: true });

        await typeValue("2024/03/19");
        await typeValue("2024/03/26");
        await expect.poll(getShownValue).toBe("2024/03/26");
        expect(emittedValues()).toEqual([]);

        await typeValue("2024/03/20");
        await typeValue("2024/03/25");
        await expect.poll(getShownValue).toBe("2024/03/25");
        expect(emittedValues()).toEqual([firstDay, lastDay]);
      });
    },
  );
});

// The values of a picker with date and time (dateType="datetime") in different time zones.
//
// Contract: the picker shows and reads everything in its own time zone. The value it emits is that
// moment as a UTC ISO string. The time zone of the browser must not influence either.
//
// The time zone handling of this mode is done by the underlying library. These tests are the
// safety net for updating or replacing it.
describe("mt-datepicker date and time values", () => {
  // What is expected in each time zone the picker can be set to
  const expectedIn: Record<
    string,
    {
      shownNoon: string;
      typedMorning: string;
      timeAroundMidnight: string;
      today: string;
      thatTimeOnThe20th: string;
      minDate: string;
      maxDate: string;
    }
  > = {
    UTC: {
      // How 2000-01-10T12:00:00.000Z is shown
      shownNoon: "2000/01/10, 12:00",
      // What "2000/01/15, 08:30" typed into the picker is as a UTC value
      typedMorning: "2000-01-15T08:30:00.000Z",
      // The time and day it is at AROUND_MIDNIGHT, and that time on July 20
      timeAroundMidnight: "23:30",
      today: "2024-07-15",
      thatTimeOnThe20th: "2024-07-20T23:30:00.000Z",
      // 00:30 on March 20 and 23:30 on March 22
      minDate: "2024-03-20T00:30:00.000Z",
      maxDate: "2024-03-22T23:30:00.000Z",
    },
    "Europe/Berlin": {
      shownNoon: "2000/01/10, 13:00",
      typedMorning: "2000-01-15T07:30:00.000Z",
      timeAroundMidnight: "01:30",
      today: "2024-07-16",
      thatTimeOnThe20th: "2024-07-19T23:30:00.000Z",
      minDate: "2024-03-19T23:30:00.000Z",
      maxDate: "2024-03-22T22:30:00.000Z",
    },
    "America/New_York": {
      shownNoon: "2000/01/10, 07:00",
      typedMorning: "2000-01-15T13:30:00.000Z",
      timeAroundMidnight: "19:30",
      today: "2024-07-15",
      thatTimeOnThe20th: "2024-07-20T23:30:00.000Z",
      minDate: "2024-03-20T04:30:00.000Z",
      maxDate: "2024-03-23T03:30:00.000Z",
    },
    "Asia/Tokyo": {
      shownNoon: "2000/01/10, 21:00",
      typedMorning: "2000-01-14T23:30:00.000Z",
      timeAroundMidnight: "08:30",
      today: "2024-07-16",
      thatTimeOnThe20th: "2024-07-19T23:30:00.000Z",
      minDate: "2024-03-19T15:30:00.000Z",
      maxDate: "2024-03-22T14:30:00.000Z",
    },
  };

  describe.each(timeZonePairs)(
    "with the picker in $timeZone and the browser in $browserTimeZone",
    ({ browserTimeZone, timeZone }) => {
      const expected = expectedIn[timeZone];
      const dateTime = { dateType: "datetime", locale: "en-US", timeZone } as const;

      beforeEach(() => {
        setBrowserTimeZone(browserTimeZone);
      });

      it("shows the value as the time it is in the time zone of the picker", async () => {
        renderDatepicker({ ...dateTime, modelValue: "2000-01-10T12:00:00.000Z" });

        await expect.poll(getShownValue).toBe(expected.shownNoon);

        await openCalendar();
        expect(getShownTime()).toBe(expected.shownNoon.split(", ")[1]);
      });

      it("reads a typed date and time in the time zone of the picker", async () => {
        const { emittedValues } = renderDatepicker({ ...dateTime, textInput: true });

        await typeValue("2000/01/15, 08:30");

        await expect.poll(getShownValue).toBe("2000/01/15, 08:30");
        expect(emittedValues()).toEqual([expected.typedMorning]);
      });

      it("keeps the time when another day is clicked", async () => {
        const { emittedValues } = renderDatepicker({
          ...dateTime,
          modelValue: "2000-01-10T12:00:00.000Z",
        });
        await expect.poll(getShownValue).toBe(expected.shownNoon);

        await clickDay("2000-01-15");

        await expect.poll(getShownValue).toBe(expected.shownNoon.replace("01/10", "01/15"));
        expect(emittedValues()).toEqual(["2000-01-15T12:00:00.000Z"]);
      });

      it("uses the current time when a day is clicked in an empty picker", async () => {
        setCurrentTime(AROUND_MIDNIGHT);
        const { emittedValues } = renderDatepicker(dateTime);
        await openCalendar();
        expect(getShownTime()).toBe(expected.timeAroundMidnight);

        await clickDay("2024-07-20");

        await expect.poll(getShownValue).toBe(`2024/07/20, ${expected.timeAroundMidnight}`);
        expect(emittedValues()).toEqual([expected.thatTimeOnThe20th]);
      });

      it("marks the current day in the time zone of the picker as today", async () => {
        setCurrentTime(AROUND_MIDNIGHT);
        renderDatepicker(dateTime);

        await openCalendar();

        expect(getDayMarkedAsToday()).toBe(expected.today);
      });

      it("applies minDate and maxDate to the day they fall on in the time zone", async () => {
        renderDatepicker({
          ...dateTime,
          modelValue: "2024-03-21T12:00:00.000Z",
          minDate: expected.minDate,
          maxDate: expected.maxDate,
        });

        await openCalendar();

        expect(isDayDisabled("2024-03-19")).toBe(true);
        expect(isDayDisabled("2024-03-20")).toBe(false);
        expect(isDayDisabled("2024-03-22")).toBe(false);
        expect(isDayDisabled("2024-03-23")).toBe(true);
      });
    },
  );

  // A limit given as a plain day has no time, so it stands for the whole day in the time zone of
  // the picker: every time of the day of minDate and of the day of maxDate can be chosen.
  describe.each([
    // 00:30 on March 20 and 10:00 on March 25 in each time zone
    {
      timeZone: "UTC",
      earlyOnTheFirstDay: "2024-03-20T00:30:00.000Z",
      duringTheLastDay: "2024-03-25T10:00:00.000Z",
    },
    {
      timeZone: "America/New_York",
      earlyOnTheFirstDay: "2024-03-20T04:30:00.000Z",
      duringTheLastDay: "2024-03-25T14:00:00.000Z",
    },
    {
      timeZone: "Asia/Tokyo",
      earlyOnTheFirstDay: "2024-03-19T15:30:00.000Z",
      duringTheLastDay: "2024-03-25T01:00:00.000Z",
    },
  ])(
    "with plain days as minDate and maxDate and the picker in $timeZone",
    ({ timeZone, earlyOnTheFirstDay, duringTheLastDay }) => {
      const limited = {
        dateType: "datetime",
        timeZone,
        minDate: "2024-03-20",
        maxDate: "2024-03-25",
      } as const;

      it.each([
        ["minDate is the first day", "2024-03-19", "2024-03-20"],
        ["maxDate is the last day", "2024-03-26", "2024-03-25"],
      ])("%s that can be picked in the calendar", async (_, dayOutside, dayOfTheLimit) => {
        // Noon on March 22 in UTC, which is March 22 in every tested time zone
        renderDatepicker({ ...limited, modelValue: "2024-03-22T12:00:00.000Z" });

        await openCalendar();

        expect(isDayDisabled(dayOutside)).toBe(true);
        expect(isDayDisabled(dayOfTheLimit)).toBe(false);
      });

      it("reads every typed time of the days from minDate to maxDate and none outside", async () => {
        const { emittedValues } = renderDatepicker({ ...limited, textInput: true });

        await typeValue("2024/03/19, 23:30");
        await typeValue("2024/03/26, 00:30");
        await expect.poll(getShownValue).toBe("2024/03/26, 00:30");
        expect(emittedValues()).toEqual([]);

        await typeValue("2024/03/20, 00:30");
        await typeValue("2024/03/25, 10:00");
        await expect.poll(getShownValue).toBe("2024/03/25, 10:00");
        expect(emittedValues()).toEqual([earlyOnTheFirstDay, duringTheLastDay]);
      });
    },
  );

  it("shows the time in the new time zone when the time zone changes", async () => {
    const { setProps, onUpdate } = renderDatepicker({
      dateType: "datetime",
      timeZone: "UTC",
      modelValue: "2024-12-31T13:00:00Z",
    });
    await expect.poll(getShownValue).toBe("2024/12/31, 13:00");

    // Sydney is 11 hours ahead of UTC in December, so it is already the next year there
    await setProps({ timeZone: "Australia/Sydney" });

    await expect.poll(getShownValue).toBe("2025/01/01, 00:00");
    expect(onUpdate).not.toHaveBeenCalled();
  });

  it("emits the date and time picked in the calendar as the moment it is in the time zone", async () => {
    const { onUpdate } = renderDatepicker({
      dateType: "datetime",
      locale: "en-US",
      timeZone: "America/New_York",
      modelValue: "2023-07-18T09:15:00.000Z",
    });
    await openCalendar();

    await selectTime("hours", "00");
    await selectTime("minutes", "00");
    await selectMonth("Mar");
    await selectYear(2025);
    await clickDay("2025-03-15");

    // Midnight on March 15 in New York, which is 4 hours behind UTC in summer time
    await expect.poll(isCalendarOpen).toBe(false);
    await expect.poll(getShownValue).toBe("2025/03/15, 00:00");
    expect(onUpdate).toHaveBeenLastCalledWith("2025-03-15T04:00:00.000Z");
  });

  it("emits a clicked range with the current time on both days", async () => {
    const { emittedValues } = renderDatepicker({
      dateType: "datetime",
      locale: "en-US",
      range: true,
    });

    // The first click emits a range without an end and leaves the calendar open
    await clickDay("2024-07-20");
    await expect.poll(emittedValues).toHaveLength(1);
    await clickDay("2024-07-22", { stillOpen: true });

    await expect.poll(getShownValue).toBe("2024/07/20, 09:00 - 2024/07/22, 09:00");
    expect(emittedValues()).toEqual([
      ["2024-07-20T09:00:00.000Z", null],
      ["2024-07-20T09:00:00.000Z", "2024-07-22T09:00:00.000Z"],
    ]);
  });

  it("passes the time in the time zone of the picker to a custom format function", async () => {
    setBrowserTimeZone("Asia/Tokyo");
    // 02:30 UTC is 22:30 on the day before in New York
    renderDatepicker({
      dateType: "datetime",
      timeZone: "America/New_York",
      modelValue: "2024-03-20T02:30:00Z",
      format: (date: Date) => `Day ${date.getDate()} at ${date.getHours()}:${date.getMinutes()}`,
    });

    await expect.poll(getShownValue).toBe("Day 19 at 22:30");
  });

  // Clocks in Europe/Berlin went from 02:00 to 03:00 on March 29, 2026
  it.each([
    ["on the day the clocks change", "2026/03/29, 03:30", "2026-03-29T01:30:00.000Z"],
    ["in summer time", "2026/04/03, 14:00", "2026-04-03T12:00:00.000Z"],
  ])("keeps a time typed %s when the picker is opened again", async (_, typed, emitted) => {
    const { emittedValues } = renderDatepicker({
      dateType: "datetime",
      locale: "en-US",
      timeZone: "Europe/Berlin",
      textInput: true,
    });

    await typeValue(typed);

    await expect.poll(getShownValue).toBe(typed);
    expect(emittedValues()).toEqual([emitted]);

    // Opening and closing the picker without a change must not move the time
    await openCalendar();
    await closeCalendar();

    await expect.poll(getShownValue).toBe(typed);
    expect(emittedValues()).toEqual([emitted]);
  });

  describe("with a time zone that does not exist", () => {
    const unknownTimeZone = { dateType: "datetime", timeZone: "Not/A_Zone" } as const;

    beforeEach(() => {
      // Far from UTC, so falling back to UTC and falling back to the browser are told apart
      setBrowserTimeZone("Asia/Tokyo");
      silenceWarnings();
    });

    it("shows the value as its time in UTC", async () => {
      renderDatepicker({ ...unknownTimeZone, modelValue: "2000-01-10T12:00:00.000Z" });

      await expect.poll(getShownValue).toBe("2000/01/10, 12:00");
    });

    it("reads a typed date and time as UTC", async () => {
      const { emittedValues } = renderDatepicker({ ...unknownTimeZone, textInput: true });

      await typeValue("2000/01/15, 08:30");

      await expect.poll(getShownValue).toBe("2000/01/15, 08:30");
      expect(emittedValues()).toEqual(["2000-01-15T08:30:00.000Z"]);
    });
  });

  // An empty time zone, for example of a user who has none in their profile, means the time
  // zone of the browser
  describe("with an empty time zone", () => {
    const emptyTimeZone = { dateType: "datetime", timeZone: "" } as const;

    beforeEach(() => {
      // Far from UTC, so the time zone of the browser and UTC are told apart
      setBrowserTimeZone("Asia/Tokyo");
    });

    it("shows the value as its time in the time zone of the browser", async () => {
      renderDatepicker({ ...emptyTimeZone, modelValue: "2024-03-20T13:30:00.000Z" });

      await expect.poll(getShownValue).toBe("2024/03/20, 22:30");
    });

    it("reads a typed date and time in the time zone of the browser", async () => {
      const { emittedValues } = renderDatepicker({ ...emptyTimeZone, textInput: true });

      await typeValue("2024/03/21, 08:00");

      // Tokyo is 9 hours ahead of UTC
      await expect.poll(emittedValues).toEqual(["2024-03-20T23:00:00.000Z"]);
      await expect.poll(getShownValue).toBe("2024/03/21, 08:00");
    });
  });

  describe("with a time zone given as an offset", () => {
    beforeEach(() => {
      // Far from UTC and from the offsets, so neither is mistaken for the time zone of the picker
      setBrowserTimeZone("America/Los_Angeles");
    });

    it("shows and reads the value at that offset", async () => {
      const { emittedValues } = renderDatepicker({
        dateType: "datetime",
        timeZone: "+05:30",
        textInput: true,
        modelValue: "2024-03-20T13:30:00.000Z",
      });
      await expect.poll(getShownValue).toBe("2024/03/20, 19:00");
      expect(screen.getByTestId("time-zone-hint")).toHaveTextContent("+05:30");

      await typeValue("2024/03/21, 08:00");

      await expect.poll(getShownValue).toBe("2024/03/21, 08:00");
      expect(emittedValues()).toEqual(["2024-03-21T02:30:00.000Z"]);
    });

    // Older browsers only know time zones by name and reject an offset. It is a valid time zone
    // all the same, and the picker has to work in it there too.
    describe("in a browser that only knows time zones by name", () => {
      // An offset that no other test uses, see simulateBrowserWithoutOffsetTimeZones
      const offsetTimeZone = { dateType: "datetime", timeZone: "+03:00" } as const;

      beforeEach(() => {
        silenceWarnings();
        simulateBrowserWithoutOffsetTimeZones();
      });

      it("shows the value as its time at that offset and names the offset in the hint", async () => {
        renderDatepicker({ ...offsetTimeZone, modelValue: "2024-03-20T13:30:00.000Z" });

        await expect.poll(getShownValue).toBe("2024/03/20, 16:30");
        expect(screen.getByTestId("time-zone-hint")).toHaveTextContent("+03:00");
      });

      it("reads a typed date and time at that offset", async () => {
        const { emittedValues } = renderDatepicker({ ...offsetTimeZone, textInput: true });

        await typeValue("2024/03/21, 08:00");

        await expect.poll(emittedValues).toEqual(["2024-03-21T05:00:00.000Z"]);
        await expect.poll(getShownValue).toBe("2024/03/21, 08:00");
      });
    });
  });
});
