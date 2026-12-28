// @vitest-environment node
import { existsSync, readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import ts from "typescript";
import { parse, type SFCTemplateBlock } from "vue/compiler-sfc";
import { createChecker } from "vue-component-meta";

type TemplateNode = NonNullable<SFCTemplateBlock["ast"]>["children"][number];

const guidelines =
  "https://meteor.shopware.com/documentation/guidelines/components#what-counts-as-breaking";
const updateCommand =
  "pnpm --dir packages/component-library exec vitest run src/public-api.spec.ts -u";

const index = fileURLToPath(new URL("./index.ts", import.meta.url));
const sdkTypes = fileURLToPath(new URL("../../admin-sdk/es/index.d.ts", import.meta.url));

// The entity components take prop types from the build output of the Admin SDK.
if (!existsSync(sdkTypes)) {
  throw new Error(
    "The public API cannot be read without a build of the Admin SDK. " +
      "Run: pnpm turbo run build --filter=@shopware-ag/meteor-admin-sdk",
  );
}

const checker = createChecker(fileURLToPath(new URL("../tsconfig.app.json", import.meta.url)));

function readExports() {
  const program = checker.getProgram();
  const source = program?.getSourceFile(index);
  const types = program?.getTypeChecker();
  const module = source && types?.getSymbolAtLocation(source);

  if (!types || !module) {
    throw new Error(`The exports of ${index} could not be read.`);
  }

  return types
    .getExportsOfModule(module)
    .map((symbol) => {
      const target = symbol.flags & ts.SymbolFlags.Alias ? types.getAliasedSymbol(symbol) : symbol;

      return {
        name: symbol.name,
        isValue: (target.flags & ts.SymbolFlags.Value) !== 0,
        file: target.declarations?.[0]?.getSourceFile().fileName ?? "",
      };
    })
    .sort((a, b) => a.name.localeCompare(b.name, "en"));
}

// The slots of a component without `<script setup>` have no types. Their names are in the template.
function readTemplateSlots(file: string) {
  const names = new Set<string>();

  const visit = (node: TemplateNode) => {
    if (!("tag" in node)) return;

    if (node.tag === "slot") {
      let name = "default";

      for (const prop of node.props) {
        if ("value" in prop && prop.name === "name" && prop.value) {
          name = prop.value.content;
        } else if ("arg" in prop && prop.name === "bind" && prop.arg?.loc.source === "name") {
          name = `[${prop.exp?.loc.source ?? "name"}]`;
        }
      }

      names.add(name);
    }

    node.children.forEach(visit);
  };

  parse(readFileSync(file, "utf8")).descriptor.template?.ast?.children.forEach(visit);

  return [...names];
}

function describeApi(file: string) {
  const { props, events, slots } = checker.getComponentMeta(file);
  const typedSlots = slots.map((slot) => slot.name);
  const oneLine = (type: string) => type.replace(/\s+/g, " ");
  const section = (title: string, lines: string[]) =>
    lines.length ? [title, ...lines.sort().map((line) => `  ${line}`)] : [];

  return [
    ...section(
      "props",
      props
        .filter((prop) => !prop.global)
        .map(
          (prop) =>
            `${prop.name}${prop.required ? "" : "?"}: ${oneLine(prop.type)}` +
            (prop.default === undefined ? "" : ` = ${prop.default}`),
        ),
    ),
    ...section(
      "events",
      events.map((event) => `${event.name}: ${oneLine(event.type)}`),
    ),
    ...section("slots", [
      ...slots.map((slot) => `${slot.name}: ${oneLine(slot.type)}`),
      ...readTemplateSlots(file).filter((name) => !typedSlots.includes(name)),
    ]),
  ].join("\n");
}

// Vitest only says that a snapshot does not match. This adds what that means.
function explain(error: unknown, what: string) {
  if (error instanceof Error) {
    error.message = [
      `Public API check: ${what} changed.`,
      "This can break apps and plugins. Removing or renaming an entry, or accepting less than before, is a breaking change.",
      `It only ships in a major version or on an experimental component: ${guidelines}`,
      `Not breaking, or intended? Update the snapshot and commit it: ${updateCommand}`,
      "",
      error.message,
    ].join("\n");
  }

  return error;
}

const exports = readExports();

// A component can have a second export name, such as the deprecated `Sw` aliases.
const components = exports.filter(
  (entry, position) =>
    entry.isValue &&
    entry.file.endsWith(".vue") &&
    exports.findIndex((other) => other.isValue && other.file === entry.file) === position,
);

describe("public API", () => {
  it("has the same exports as before", () => {
    // ARRANGE
    const names = exports.map((entry) => (entry.isValue ? entry.name : `type ${entry.name}`));

    // ACT & ASSERT
    try {
      expect(names).toMatchSnapshot();
    } catch (error) {
      throw explain(error, "the exports of the component library");
    }
  });

  it.each(components.map((component) => [component.name, component.file]))(
    "%s has the same props, events and slots as before",
    (name, file) => {
      // ARRANGE
      const api = describeApi(file);

      // ACT & ASSERT
      try {
        expect(api).toMatchSnapshot();
      } catch (error) {
        throw explain(error, `the props, events or slots of ${name}`);
      }
    },
  );
});
