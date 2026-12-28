// @vitest-environment node
import { readdirSync, readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import ts from "typescript";

const guidelines = "https://meteor.shopware.com/documentation/guidelines/components#tests";

// Components from before this test that still miss a file. Nothing is added to these lists.
const withoutSpec = [
  "MtActionMenu",
  "MtActionMenuGroup",
  "MtBadge",
  "MtChart",
  "MtEntityDataTable",
  "MtEntitySelect",
  "MtInset",
  "MtProgressBar",
  "MtPromoBadge",
  "MtSkeletonBar",
  "MtTextEditor",
  "MtTextEditorToolbarButton",
  "MtThemeProvider",
  "MtToast",
];
const withoutVisualTest = [
  "MtActionMenuGroup",
  "MtActionMenuItem",
  "MtContainer",
  "MtGrantPermissionServiceBanner",
  "MtInset",
  "MtPanel",
  "MtPopoverItem",
  "MtPopoverItemResult",
  "MtThemeProvider",
  "MtThemeSelect",
  "MtUser",
];

const src = fileURLToPath(new URL(".", import.meta.url));
const index = ts.createSourceFile(
  "index.ts",
  readFileSync(`${src}index.ts`, "utf8"),
  ts.ScriptTarget.Latest,
);

// Every component that `index.ts` imports is public. Its folder is the first one with the `mt-`
// prefix, so a part in the folder of its parent shares the files of the parent.
const components = index.statements.flatMap((statement) => {
  if (!ts.isImportDeclaration(statement) || !ts.isStringLiteral(statement.moduleSpecifier)) {
    return [];
  }

  const name = statement.importClause?.name?.text;
  const path = statement.moduleSpecifier.text.replace(/^[.@]\//, "");
  const folders = path.split("/");
  const depth = folders.findIndex((folder) => folder.startsWith("mt-"));

  return name && path.endsWith(".vue")
    ? [{ name, folder: folders.slice(0, depth + 1).join("/") }]
    : [];
});

function isVisualTest(path: string) {
  return (
    path.endsWith(".interactive.stories.ts") &&
    readFileSync(path, "utf8").includes("export const VisualTest")
  );
}

function withoutFile(isWanted: (path: string) => boolean) {
  return components
    .filter(
      ({ folder }) =>
        !readdirSync(`${src}${folder}`).some((file) => isWanted(`${src}${folder}/${file}`)),
    )
    .map(({ name }) => name)
    .sort();
}

function explain(what: string, list: string) {
  return [
    `Completeness check: the components without ${what} are not the ones listed in this test.`,
    `+ marks a component without ${what}. Every component has one: ${guidelines}`,
    `- marks a component that has one now. Remove it from the list \`${list}\` in this test`,
  ].join("\n");
}

describe("every public component", () => {
  it("has a spec", () => {
    // ARRANGE
    const missing = withoutFile((path) => path.endsWith(".spec.ts"));

    // ACT & ASSERT
    expect(missing, explain("a spec", "withoutSpec")).toEqual(withoutSpec);
  });

  it("has a visual test story", () => {
    // ARRANGE
    const missing = withoutFile(isVisualTest);

    // ACT & ASSERT
    expect(missing, explain("a visual test story", "withoutVisualTest")).toEqual(withoutVisualTest);
  });
});
