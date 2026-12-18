import { kebabCase } from "scule";

// Kept apart from the Nuxt module in index.ts, and free of Nuxt imports, so the
// unit test can load it in plain Node.

export interface ExampleComponent {
  pascalName: string;
  filePath: string;
  /** A component example, or a block (a page template) from the Blocks section. */
  kind: "example" | "block";
  /** Owning component slug, or the group of a block, derived from the
   *  examples/<group>/ or blocks/<group>/ folder. */
  component?: string;
  code?: string;
}

/**
 * The `#component-example/nitro` module of the dev server. It reads the JSON
 * files from the build dir on each first access, so an example added while the
 * dev server runs is found without a restart.
 */
export function devServerModule(outputDir: string): string {
  return `import { readFileSync } from 'node:fs'

const basePath = ${JSON.stringify(outputDir)}
const cache = Object.create(null)

export function getComponentExample(name) {
  if (!(name in cache)) {
    try {
      cache[name] = JSON.parse(readFileSync(basePath + '/' + name + '.json', 'utf-8'))
    } catch {
      cache[name] = null
    }
  }
  return cache[name]
}

export function listComponentExamples() {
  try {
    return JSON.parse(readFileSync(basePath + '/index.json', 'utf-8'))
  } catch {
    return []
  }
}
`;
}

/**
 * The `#component-example/nitro` module of a production build, with the index
 * and the source of every example inlined.
 *
 * The deployed server cannot read them from the build dir: that folder exists
 * on the machine that builds, not in the serverless function. Reading it there
 * made every lookup fail quietly, so the pages served through the MCP server
 * lost their example code and the examples resource was an empty list, while
 * the prerendered pages looked fine.
 */
export function inlinedServerModule(components: ExampleComponent[]): string {
  const examples: Record<string, { code: string; pascalName: string }> = {};
  for (const component of components) {
    if (!component.code) continue;
    examples[component.pascalName] = {
      code: component.code,
      pascalName: component.pascalName,
    };
  }
  const data = JSON.stringify({ examples, index: exampleIndex(components) });

  // The data is a string that is parsed on first use, so the server does not
  // pay for it on every cold start.
  return `let data

function load() {
  return (data ??= JSON.parse(${JSON.stringify(data)}))
}

export function getComponentExample(name) {
  const { examples } = load()
  return Object.hasOwn(examples, name) ? examples[name] : null
}

export function listComponentExamples() {
  return load().index
}
`;
}

/**
 * Every example as an entry of the examples MCP resource. `name` round-trips
 * with exampleKey(): kebabCase(pascalName).
 */
export function exampleIndex(components: ExampleComponent[]) {
  return components.map((component) => ({
    name: kebabCase(component.pascalName),
    pascalName: component.pascalName,
    kind: component.kind,
    component: component.component,
  }));
}
