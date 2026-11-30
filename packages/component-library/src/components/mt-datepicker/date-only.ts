/**
 * Helpers for the days and time zones of mt-datepicker.
 *
 * A date-only picker has no visible time. To keep a hidden time of day from leaking into the
 * emitted value, the picker reduces every value to its calendar day ("yyyy-MM-dd") and these
 * helpers translate between such a day and the instant the component exposes: midnight of that
 * day in the configured time zone.
 *
 * The clock of a time zone is read from the date type of the underlying library, which also knows
 * time zones given as an offset in browsers that only know time zones by name.
 */
import { TZDate } from "@vuepic/vue-datepicker";

/** The time zone a picker works in. Without one it works in the time zone of the browser. */
export type PickerTimeZone = string | undefined;

const DATE_ONLY_PATTERN = /^(\d{4})-(\d{2})-(\d{2})$/;

const ONE_DAY_IN_MS = 24 * 60 * 60 * 1000;

/**
 * Returns the time zone the picker works in: the given one if it exists, and "UTC" if it does
 * not. An empty time zone stands for the time zone of the browser and is returned as undefined.
 */
export function resolveTimeZone(timeZone: string | null | undefined): PickerTimeZone {
  if (!timeZone) return undefined;

  return Number.isNaN(new TZDate(Date.now(), timeZone).getTime()) ? "UTC" : timeZone;
}

/**
 * Returns a date whose getters, such as `getHours`, answer in the time zone. A plain Date
 * answers in the time zone of the browser already.
 */
export function toZonedDate(ms: number, timeZone: PickerTimeZone): Date {
  return timeZone ? new TZDate(ms, timeZone) : new Date(ms);
}

/**
 * Returns what a clock in the time zone shows at the instant, as if it were a UTC time. Two of
 * these values are as far apart as the two clock readings.
 */
function getWallClockAsUtc(ms: number, timeZone: PickerTimeZone): number {
  const zoned = toZonedDate(ms, timeZone);

  return Date.UTC(
    zoned.getFullYear(),
    zoned.getMonth(),
    zoned.getDate(),
    zoned.getHours(),
    zoned.getMinutes(),
    zoned.getSeconds(),
  );
}

function getOffsetMs(ms: number, timeZone: PickerTimeZone): number {
  return getWallClockAsUtc(ms, timeZone) - Math.floor(ms / 1000) * 1000;
}

function pad(value: number, length: number): string {
  return String(value).padStart(length, "0");
}

/**
 * Returns the calendar day ("yyyy-MM-dd") the given instant falls on in the time zone.
 * Returns null for values that are not a valid date.
 */
export function toDateOnlyString(value: Date | string, timeZone: PickerTimeZone): string | null {
  const ms = typeof value === "string" ? Date.parse(value) : value.getTime();
  if (Number.isNaN(ms)) return null;

  const zoned = toZonedDate(ms, timeZone);

  return `${pad(zoned.getFullYear(), 4)}-${pad(zoned.getMonth() + 1, 2)}-${pad(zoned.getDate(), 2)}`;
}

/**
 * Returns midnight UTC of the calendar day ("yyyy-MM-dd") in milliseconds, or null if the value
 * is not a calendar day that exists.
 */
function parseDateOnlyString(dateOnly: string): number | null {
  const match = DATE_ONLY_PATTERN.exec(dateOnly);
  if (!match) return null;

  const [year, month, day] = match.slice(1).map(Number);
  const midnightAsUtc = Date.UTC(year, month - 1, day);
  const parsed = new Date(midnightAsUtc);
  if (parsed.getUTCMonth() !== month - 1 || parsed.getUTCDate() !== day) return null;

  return midnightAsUtc;
}

/**
 * Returns true if the value is a calendar day ("yyyy-MM-dd") that exists.
 */
export function isDateOnlyString(value: string): boolean {
  return parseDateOnlyString(value) !== null;
}

/**
 * Returns the first moment of the day in the time zone, in milliseconds. The day is given as its
 * midnight UTC.
 */
function getStartOfDayMs(midnightAsUtc: number, timeZone: PickerTimeZone): number {
  const day = new Date(midnightAsUtc).getUTCDate();

  // The offset depends on the instant, which is what we are looking for. Start with the offset
  // around that time and correct it once in case a clock change lies in between.
  const firstGuess = midnightAsUtc - getOffsetMs(midnightAsUtc, timeZone);
  const corrected = midnightAsUtc - getOffsetMs(firstGuess, timeZone);

  // If a clock change skips midnight, the correction lands on the previous day. The first guess
  // is then the first moment that exists on the requested day.
  return toZonedDate(corrected, timeZone).getDate() === day ? corrected : firstGuess;
}

/**
 * Returns the UTC ISO string of midnight of the calendar day ("yyyy-MM-dd") in the time zone.
 * If midnight does not exist on that day (clocks skip it), the first moment of the day is used.
 * Returns null for values that are not a valid calendar day.
 */
export function dateOnlyStringToUtcIso(dateOnly: string, timeZone: PickerTimeZone): string | null {
  const midnightAsUtc = parseDateOnlyString(dateOnly);
  if (midnightAsUtc === null) return null;

  return new Date(getStartOfDayMs(midnightAsUtc, timeZone)).toISOString();
}

/**
 * Returns the UTC ISO string of the last millisecond of the calendar day ("yyyy-MM-dd") in the
 * time zone. Returns null for values that are not a valid calendar day.
 */
export function dateOnlyStringToEndOfDayUtcIso(
  dateOnly: string,
  timeZone: PickerTimeZone,
): string | null {
  const midnightAsUtc = parseDateOnlyString(dateOnly);
  if (midnightAsUtc === null) return null;

  // One millisecond before the next day starts, which also holds for a day that is shorter or
  // longer than 24 hours because the clocks change
  return new Date(getStartOfDayMs(midnightAsUtc + ONE_DAY_IN_MS, timeZone) - 1).toISOString();
}
