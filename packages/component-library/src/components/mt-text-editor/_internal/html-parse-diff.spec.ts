import type { Extension } from "@tiptap/core";
import Document from "@tiptap/extension-document";
import Paragraph from "@tiptap/extension-paragraph";
import Text from "@tiptap/extension-text";
import { getHtmlParseDiff } from "./html-parse-diff";

const extensions = [Document, Paragraph, Text] as unknown as Extension[];

describe("getHtmlParseDiff", () => {
  it("reports no diff for empty content", async () => {
    expect((await getHtmlParseDiff("", extensions)).hasDiff).toBe(false);
    expect((await getHtmlParseDiff(null as unknown as string, extensions)).hasDiff).toBe(false);
  });

  it("reports no diff for plain text without markup", async () => {
    const diff = await getHtmlParseDiff("Lorem ipsum dolor sit amet.", extensions);

    expect(diff.hasDiff).toBe(false);
  });

  it("reports a diff for markup that the editor cannot represent", async () => {
    const diff = await getHtmlParseDiff("<section><p>Text</p></section>", extensions);

    expect(diff.hasDiff).toBe(true);
  });
});
