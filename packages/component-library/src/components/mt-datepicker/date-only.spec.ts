import { describe, expect, it } from "vitest";
import {
  dateOnlyStringToEndOfDayUtcIso,
  dateOnlyStringToUtcIso,
  isDateOnlyString,
  resolveTimeZone,
  toDateOnlyString,
} from "./date-only";

// The conversion between a calendar day and a moment, which the date-only picker is built on.
//
// These tests call the functions of date-only.ts directly, without a picker. They describe the
// helper, not the picker: what a user sees and what a parent receives is defined in
// mt-datepicker.spec.ts. If the picker stops using one of these functions, its tests go with it.
describe("date-only", () => {
  describe("toDateOnlyString", () => {
    it.each([
      ["2000-01-10T00:00:00.000Z", "UTC", "2000-01-10"],
      ["2000-01-10T00:00:00.000Z", "Europe/Berlin", "2000-01-10"],
      ["2000-01-10T00:00:00.000Z", "America/New_York", "2000-01-09"],
      ["2000-01-10T23:30:00.000Z", "Europe/Berlin", "2000-01-11"],
      ["2000-01-10T15:00:00.000Z", "Asia/Tokyo", "2000-01-11"],
      ["2024-07-19T22:00:00.000Z", "Europe/Berlin", "2024-07-20"],
      ["2024-03-20T14:30:00+01:00", "UTC", "2024-03-20"],
    ])("returns the day %s falls on in %s", (value, timeZone, expected) => {
      expect(toDateOnlyString(value, timeZone)).toBe(expected);
    });

    it("accepts a Date object", () => {
      expect(toDateOnlyString(new Date("2000-01-10T00:00:00.000Z"), "America/New_York")).toBe(
        "2000-01-09",
      );
    });

    it("returns null for an invalid date", () => {
      expect(toDateOnlyString("not a date", "UTC")).toBeNull();
    });
  });

  describe("dateOnlyStringToUtcIso", () => {
    it.each([
      ["2000-01-15", "UTC", "2000-01-15T00:00:00.000Z"],
      ["2000-01-15", "Europe/Berlin", "2000-01-14T23:00:00.000Z"],
      ["2024-07-20", "Europe/Berlin", "2024-07-19T22:00:00.000Z"],
      ["2000-01-15", "America/New_York", "2000-01-15T05:00:00.000Z"],
      ["2024-07-20", "America/New_York", "2024-07-20T04:00:00.000Z"],
      ["2000-01-15", "Asia/Tokyo", "2000-01-14T15:00:00.000Z"],
      ["2000-01-15", "Asia/Kolkata", "2000-01-14T18:30:00.000Z"],
      ["2000-01-15", "Pacific/Auckland", "2000-01-14T11:00:00.000Z"],
    ])("returns midnight of %s in %s", (dateOnly, timeZone, expected) => {
      expect(dateOnlyStringToUtcIso(dateOnly, timeZone)).toBe(expected);
    });

    it.each([
      // Clocks change later that day, so midnight still has the old offset
      ["2024-03-31", "Europe/Berlin", "2024-03-30T23:00:00.000Z"],
      ["2024-10-27", "Europe/Berlin", "2024-10-26T22:00:00.000Z"],
      ["2024-03-10", "America/New_York", "2024-03-10T05:00:00.000Z"],
      ["2024-11-03", "America/New_York", "2024-11-03T04:00:00.000Z"],
      // The day after the change uses the new offset
      ["2024-04-01", "Europe/Berlin", "2024-03-31T22:00:00.000Z"],
      ["2024-10-28", "Europe/Berlin", "2024-10-27T23:00:00.000Z"],
    ])("returns midnight of %s in %s around a clock change", (dateOnly, timeZone, expected) => {
      expect(dateOnlyStringToUtcIso(dateOnly, timeZone)).toBe(expected);
    });

    // Clocks jump from 00:00 to 01:00, so the day starts at 01:00. The last four are the days the
    // picker is tested with in mt-datepicker.spec.ts: if the time zone data of the machine says
    // otherwise for one of them, it shows here first.
    it.each([
      ["2018-11-04", "America/Sao_Paulo", "2018-11-04T03:00:00.000Z"],
      ["2023-03-26", "Asia/Beirut", "2023-03-25T22:00:00.000Z"],
      ["2024-04-26", "Africa/Cairo", "2024-04-25T22:00:00.000Z"],
      ["2024-03-31", "Asia/Beirut", "2024-03-30T22:00:00.000Z"],
      ["2024-03-31", "Atlantic/Azores", "2024-03-31T01:00:00.000Z"],
      ["2024-09-08", "America/Santiago", "2024-09-08T04:00:00.000Z"],
    ])(
      "returns the first moment of %s in %s when midnight is skipped",
      (dateOnly, timeZone, expected) => {
        expect(dateOnlyStringToUtcIso(dateOnly, timeZone)).toBe(expected);
        // One second earlier it is still the day before, so this is where the day starts
        const oneSecondEarlier = new Date(Date.parse(expected) - 1000);
        expect(toDateOnlyString(oneSecondEarlier, timeZone)).not.toBe(dateOnly);
      },
    );

    // The exact values above already round-trip. These are the days on which a clock change
    // could make the way back land on another day.
    it.each([
      ["2024-03-31", "Europe/Berlin"],
      ["2018-11-04", "America/Sao_Paulo"],
      ["2024-04-26", "Africa/Cairo"],
    ])("round-trips %s in %s", (dateOnly, timeZone) => {
      const iso = dateOnlyStringToUtcIso(dateOnly, timeZone) as string;

      expect(toDateOnlyString(iso, timeZone)).toBe(dateOnly);
    });

    it("returns null for a value that is not a calendar day", () => {
      // isDateOnlyString below covers what counts as a calendar day
      expect(dateOnlyStringToUtcIso("2000-02-30", "UTC")).toBeNull();
    });
  });

  describe("dateOnlyStringToEndOfDayUtcIso", () => {
    it.each([
      ["2024-03-25", "UTC", "2024-03-25T23:59:59.999Z"],
      ["2024-03-25", "America/New_York", "2024-03-26T03:59:59.999Z"],
      ["2024-03-25", "Asia/Tokyo", "2024-03-25T14:59:59.999Z"],
      // Clocks change during these days, which makes them 23 and 25 hours long
      ["2024-03-31", "Europe/Berlin", "2024-03-31T21:59:59.999Z"],
      ["2024-10-27", "Europe/Berlin", "2024-10-27T22:59:59.999Z"],
      // The next day has no midnight and starts at 01:00
      ["2024-04-25", "Africa/Cairo", "2024-04-25T21:59:59.999Z"],
    ])("returns the last moment of %s in %s", (dateOnly, timeZone, expected) => {
      expect(dateOnlyStringToEndOfDayUtcIso(dateOnly, timeZone)).toBe(expected);
      // One millisecond later it is the next day, so this is where the day ends
      const oneMillisecondLater = new Date(Date.parse(expected) + 1);
      expect(toDateOnlyString(new Date(expected), timeZone)).toBe(dateOnly);
      expect(toDateOnlyString(oneMillisecondLater, timeZone)).not.toBe(dateOnly);
    });

    it("returns null for a value that is not a calendar day", () => {
      expect(dateOnlyStringToEndOfDayUtcIso("2000-02-30", "UTC")).toBeNull();
    });
  });

  describe("isDateOnlyString", () => {
    it.each(["2000-01-15", "2024-02-29"])("accepts %s", (value) => {
      expect(isDateOnlyString(value)).toBe(true);
    });

    it.each(["", "2000-1-5", "2000/01/15", "2000-01-15T00:00:00.000Z", "2023-02-29", "2000-13-01"])(
      "rejects %j",
      (value) => {
        expect(isDateOnlyString(value)).toBe(false);
      },
    );
  });

  // What a picker does in each of these cases is defined in mt-datepicker.spec.ts. That is also
  // where a time zone given as an offset is tested in a browser that does not know such time
  // zones.
  describe("resolveTimeZone", () => {
    it.each(["UTC", "Europe/Berlin", "America/New_York", "+02:00", "-05:30"])(
      "keeps the time zone %s",
      (timeZone) => {
        expect(resolveTimeZone(timeZone)).toBe(timeZone);
      },
    );

    it("falls back to UTC for a time zone that does not exist", () => {
      expect(resolveTimeZone("Not/A_Zone")).toBe("UTC");
    });

    // No time zone stands for the time zone of the browser
    it.each(["", null, undefined])("returns no time zone for %j", (timeZone) => {
      expect(resolveTimeZone(timeZone)).toBeUndefined();
    });
  });
});
