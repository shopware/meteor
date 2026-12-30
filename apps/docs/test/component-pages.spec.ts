import { readdirSync, readFileSync } from "node:fs";
import { basename } from "node:path";
import { fileURLToPath } from "node:url";
import ts from "typescript";
import { describe, it, expect } from "vitest";

const guidelines =
  "https://meteor.shopware.com/documentation/guidelines/components#documentation";

// Components from before this test that still have no docs page. Nothing is added to this list.
const withoutDocsPage: string[] = [];

const folders = [
  "../content/2.components/",
  "../content/3.utilities/components/",
].map((folder) => fileURLToPath(new URL(folder, import.meta.url)));
const library = fileURLToPath(
  new URL("../../../packages/component-library/src/index.ts", import.meta.url),
);
const index = ts.createSourceFile(
  "index.ts",
  readFileSync(library, "utf8"),
  ts.ScriptTarget.Latest,
);

// Every component that the `index.ts` of the component library imports is public.
const components = index.statements.flatMap((statement) => {
  if (
    !ts.isImportDeclaration(statement) ||
    !ts.isStringLiteral(statement.moduleSpecifier)
  ) {
    return [];
  }

  const name = statement.importClause?.name?.text;
  const path = statement.moduleSpecifier.text;

  return name && path.endsWith(".vue")
    ? [{ name, file: basename(path, ".vue") }]
    : [];
});

// A page documents the component of its name and every part it shows with `:component-api`.
const documented = folders.flatMap((folder) =>
  readdirSync(folder)
    .filter((page) => page.endsWith(".md"))
    .flatMap((page) => [
      `mt-${basename(page, ".md")}`,
      ...Array.from(
        readFileSync(`${folder}${page}`, "utf8").matchAll(
          /:component-api\{[^}]*name="(\w+)"/g,
        ),
        (match) => match[1],
      ),
    ]),
);

describe("every public component", () => {
  it("has a docs page", () => {
    const missing = components
      .filter(
        ({ name, file }) =>
          !documented.includes(file) && !documented.includes(name),
      )
      .map(({ name }) => name)
      .sort();

    expect(
      missing,
      [
        "Completeness check: the components without a docs page are not the ones listed in this test.",
        `+ marks a component without a docs page. Every component has one: ${guidelines}`,
        "- marks a component that has one now. Remove it from the list `withoutDocsPage` in this test",
      ].join("\n"),
    ).toEqual(withoutDocsPage);
  });
});
