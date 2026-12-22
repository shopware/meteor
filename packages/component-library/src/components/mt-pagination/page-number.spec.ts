import { getPageNumber } from "./page-number";

describe("getPageNumber", () => {
  it.each([
    { value: "99", totalPages: 4, expected: 4 },
    { value: "0", totalPages: 4, expected: 1 },
    { value: "-5", totalPages: 4, expected: 1 },
    { value: "2", totalPages: 1, expected: 1 },
    { value: "4.5", totalPages: 4, expected: 4 },
    { value: "1e2", totalPages: 4, expected: 4 },
  ])("clamps $value to $expected with $totalPages pages", ({ value, totalPages, expected }) => {
    expect(getPageNumber(value, totalPages)).toBe(expected);
  });

  it.each(["1", "12", "40"])("keeps valid page %s unchanged", (value) => {
    expect(getPageNumber(value, 40)).toBe(Number(value));
  });

  it.each(["", "-", "1e"])("ignores incomplete numeric input %j", (value) => {
    expect(getPageNumber(value, 4)).toBeNull();
  });
});
