import { readdirSync, readFileSync } from "node:fs";
import { join, relative } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

/**
 * Checks that every link from one docs page to another, such as
 * `[**Page**](/components/page#behavior)`, leads to an existing page and, when it
 * has one, to an existing heading on that page.
 */

const contentDir = fileURLToPath(new URL("../content", import.meta.url));

function markdownFiles(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) return markdownFiles(path);
    return entry.name.endsWith(".md") ? [path] : [];
  });
}

/** `2.components/app.md` serves at `/components/app`: numeric prefixes are dropped. */
function routeOf(file: string): string {
  const segments = relative(contentDir, file).replace(/\.md$/, "").split("/");
  const route = segments
    .map((segment) => segment.replace(/^\d+\./, ""))
    .join("/");
  return `/${route.replace(/(^|\/)index$/, "")}`;
}

/** Text outside of code blocks, so links in examples of Markdown don't count. */
function prose(source: string): string {
  return source.replace(/^(```|~~~)[\s\S]*?^\1/gm, "");
}

function slugOf(heading: string): string {
  return heading
    .replace(/[`*_]/g, "")
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9 -]/g, "")
    .replace(/\s+/g, "-");
}

const pages = new Map(
  markdownFiles(contentDir).map((file) => {
    const source = readFileSync(file, "utf8");
    const anchors = new Set(
      [...prose(source).matchAll(/^#{2,4} (.+)$/gm)].map(([, heading]) =>
        slugOf(heading!),
      ),
    );

    return [routeOf(file), { file, source, anchors }];
  }),
);

describe("links between docs pages", () => {
  for (const [route, { file, source }] of pages) {
    it(`resolves every link on ${route}`, () => {
      const broken = [
        ...prose(source).matchAll(/\]\((\/[^)#\s]*)(?:#([^)\s]+))?\)/g),
      ]
        .map(([, path, anchor]) => ({ path: path!, anchor }))
        .filter(({ path, anchor }) => {
          const target = pages.get(path);
          return (
            !target || (anchor !== undefined && !target.anchors.has(anchor))
          );
        })
        .map(({ path, anchor }) => (anchor ? `${path}#${anchor}` : path));

      expect(broken, relative(contentDir, file)).toEqual([]);
    });
  }
});
