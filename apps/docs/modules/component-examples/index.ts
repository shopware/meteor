import { existsSync } from "node:fs";
import fsp from "node:fs/promises";
import { join } from "node:path";
import { defineNuxtModule } from "@nuxt/kit";
import {
  devServerModule,
  exampleIndex,
  inlinedServerModule,
  type ExampleComponent,
} from "./serverModule";

/**
 * Collects the example SFCs under app/components/content/examples and the block
 * SFCs under app/components/content/blocks, and makes their source code
 * available at build and runtime: as JSON files in the build dir, and as the
 * `#component-example/nitro` virtual module used by the API route, the
 * raw-markdown transform and the examples MCP resource. Adapted from Nuxt UI's
 * component-example module.
 */
export default defineNuxtModule({
  meta: {
    name: "component-examples",
  },
  setup(_options, nuxt) {
    let components: Record<string, ExampleComponent> = {};
    const outputDir = join(nuxt.options.buildDir, "component-examples");

    async function ensureOutputDir() {
      if (!existsSync(outputDir)) {
        await fsp.mkdir(outputDir, { recursive: true });
      }
    }

    async function readComponentCode(component: ExampleComponent) {
      component.code = await fsp.readFile(component.filePath, "utf-8");
    }

    async function writeComponentFile(component: ExampleComponent) {
      if (!component.code) return;
      await fsp.writeFile(
        join(outputDir, `${component.pascalName}.json`),
        JSON.stringify({
          code: component.code,
          pascalName: component.pascalName,
        }),
        "utf-8",
      );
    }

    // A single enumerable index of every example, for the dev server. The
    // per-example JSON files are read by name only (getComponentExample), so
    // they cannot be listed at runtime on their own.
    async function writeIndexFile() {
      await fsp.writeFile(
        join(outputDir, "index.json"),
        JSON.stringify(exampleIndex(Object.values(components))),
        "utf-8",
      );
    }

    async function writeOutput() {
      await ensureOutputDir();
      await Promise.all(
        Object.values(components).map(async (component) => {
          await readComponentCode(component);
          await writeComponentFile(component);
        }),
      );
      await writeIndexFile();
    }

    nuxt.hook("components:extend", async (allComponents) => {
      components = allComponents.reduce<Record<string, ExampleComponent>>(
        (acc, component) => {
          const match = component.shortPath.match(
            /components\/content\/(examples|blocks)\/([^/]+)\//,
          );
          if (!match) return acc;

          acc[component.pascalName] = {
            pascalName: component.pascalName,
            filePath: component.filePath,
            kind: match[1] === "blocks" ? "block" : "example",
            component: match[2],
          };
          return acc;
        },
        {},
      );
      await writeOutput();
    });

    // Refresh the JSON cache when an example file changes during dev.
    nuxt.hook("builder:watch", async (_event, path) => {
      const component = Object.values(components).find((candidate) =>
        candidate.filePath.endsWith(path),
      );
      if (component) {
        await readComponentCode(component);
        await writeComponentFile(component);
      }
    });

    nuxt.hook("nitro:config", (nitroConfig) => {
      nitroConfig.virtual = nitroConfig.virtual || {};
      // Resolved when Nitro bundles the server, which is after
      // `components:extend` collected the examples and read their source.
      nitroConfig.virtual["#component-example/nitro"] = () =>
        nuxt.options.dev
          ? devServerModule(outputDir)
          : inlinedServerModule(Object.values(components));
    });
  },
});
