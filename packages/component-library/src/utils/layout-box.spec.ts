import { describe, expect, it } from "vitest";
import { expandFour, parseResponsive, resolveResponsive, splitAlignmentPair } from "./layout-box";

describe("layout-box", () => {
  describe("expandFour", () => {
    it("expands shorthands like CSS does", () => {
      expect(expandFour(["a"])).toEqual(["a", "a", "a", "a"]);
      expect(expandFour(["a", "b"])).toEqual(["a", "b", "a", "b"]);
      expect(expandFour(["a", "b", "c"])).toEqual(["a", "b", "c", "b"]);
      expect(expandFour(["a", "b", "c", "d"])).toEqual(["a", "b", "c", "d"]);
      expect(expandFour([])).toBeUndefined();
    });
  });

  describe("splitAlignmentPair", () => {
    it("keeps multi-word keywords together", () => {
      expect(splitAlignmentPair("center")).toEqual(["center", "center"]);
      expect(splitAlignmentPair("start end")).toEqual(["start", "end"]);
      expect(splitAlignmentPair("safe center last baseline")).toEqual([
        "safe center",
        "last baseline",
      ]);
    });
  });

  describe("parseResponsive", () => {
    it("ignores plain values", () => {
      expect(parseResponsive("1fr 1fr")).toBeUndefined();
    });

    it("parses a condition with a fallback", () => {
      expect(parseResponsive("@container (inline-size > 400px) 1fr 1fr 1fr, 1fr")).toEqual({
        branches: [{ condition: "(inline-size > 400px)", value: "1fr 1fr 1fr" }],
        fallback: "1fr",
      });
    });

    it("keeps commas inside functions in the value", () => {
      expect(parseResponsive("@container (inline-size > 400px) repeat(3, 1fr), 1fr")).toEqual({
        branches: [{ condition: "(inline-size > 400px)", value: "repeat(3, 1fr)" }],
        fallback: "1fr",
      });
    });

    it("parses a container name, combined and multiple conditions", () => {
      expect(
        parseResponsive(
          "@container main (inline-size > 800px) and (block-size > 100px) large, not (inline-size > 400px) small, base",
        ),
      ).toEqual({
        containerName: "main",
        branches: [
          { condition: "(inline-size > 800px) and (block-size > 100px)", value: "large" },
          { condition: "not (inline-size > 400px)", value: "small" },
        ],
        fallback: "base",
      });
    });

    it("rejects values that could break out of the style rule", () => {
      expect(
        parseResponsive("@container (inline-size > 1px) none} body{color:red"),
      ).toBeUndefined();
      expect(parseResponsive("@container (inline-size > 1px) a</style>, b")).toBeUndefined();
    });
  });

  describe("resolveResponsive", () => {
    const convert = (value: string) => ({ "--x": value });

    it("returns plain values as inline styles", () => {
      expect(resolveResponsive([{ value: "1fr", convert }], ".a")).toEqual({
        style: { "--x": "1fr" },
        css: "",
      });
    });

    it("returns responsive values as scoped rules, first condition winning", () => {
      const { style, css } = resolveResponsive(
        [{ value: "@container (inline-size > 800px) a, (inline-size > 400px) b, c", convert }],
        ".a",
      );

      expect(style).toEqual({});
      expect(css).toBe(
        ".a{--x:c}" +
          "@container (inline-size > 400px){.a{--x:b}}" +
          "@container (inline-size > 800px){.a{--x:a}}",
      );
    });

    it("drops responsive values it cannot parse", () => {
      expect(resolveResponsive([{ value: "@container nonsense", convert }], ".a")).toEqual({
        style: {},
        css: "",
      });
    });
  });
});
