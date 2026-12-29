import path from "path";
import fs from "fs";
import { createRequire } from "node:module";
import type { Plugin } from "vite";

const requireFromHelper = createRequire(path.join(__dirname, "helper.ts"));

const interFontNames = ["Inter-roman", "Inter-italic"] as const;
const interFontOutputDirectory = "assets/fonts";

// Helper to convert kebab-case to PascalCase
export function toPascalCase(str: string): string {
  return str
    .replace(/([-_][a-z])/gi, (group) => group.toUpperCase().replace("-", "").replace("_", ""))
    .replace(/^[a-z]/, (firstChar) => firstChar.toUpperCase());
}

/**
 * This method searches for all .vue components
 * in the src directory recursively and returns them as an
 * object containing the component name as the key
 * and the component path as the value.
 *
 * The component name is the PascalCase version of the file name.
 * The component path is the absolute path to the file.
 */
export function getAllComponents() {
  const componentsDir = path.resolve(__dirname, "../src");
  const components: Record<string, string> = {};

  function walk(dir: string) {
    const files = fs.readdirSync(dir);
    for (const file of files) {
      const filePath = path.join(dir, file);
      const stat = fs.statSync(filePath);
      if (stat.isDirectory()) {
        walk(filePath);
      } else if (file.endsWith(".vue")) {
        // Get component name without extension and convert to PascalCase
        const compNameRaw = path.basename(file, ".vue");
        const compName = toPascalCase(compNameRaw);
        components[compName] = filePath;
      }
    }
  }

  walk(componentsDir);

  return components;
}

/**
 * Writes the type file for the public path of every component, for example dist/esm/MtButton.d.ts.
 * It points to the type file of the component, which has to stay in its folder. If it moved, its
 * relative imports would lead nowhere, and TypeScript would silently type what they import as `any`.
 */
export function writeComponentTypeEntries(components: Record<string, string>) {
  const sourceDirectory = path.resolve(__dirname, "../src");

  for (const format of ["esm", "common"]) {
    const outputDirectory = path.resolve(__dirname, "../dist", format);

    for (const [name, componentPath] of Object.entries(components)) {
      const typePath = path.relative(sourceDirectory, componentPath).replace(/\.vue$/, "");
      if (!fs.existsSync(path.join(outputDirectory, `${typePath}.d.ts`))) continue;

      fs.writeFileSync(
        path.join(outputDirectory, `${name}.d.ts`),
        `export * from "./${typePath}";\nexport { default } from "./${typePath}";\n`,
      );
    }
  }
}

/**
 * Fails the build when a relative import in a type file leads nowhere.
 */
export function checkTypeImports(typeFiles: ReadonlyMap<string, string>) {
  const isFile = (file: string) => fs.existsSync(file) && fs.statSync(file).isFile();
  const brokenImports: string[] = [];

  for (const [filePath, content] of typeFiles) {
    for (const [, importPath] of content.matchAll(/(?:from|import)\s*\(?\s*["'](\.[^"']*)["']/g)) {
      const target = path.resolve(path.dirname(filePath), importPath);

      if (![target, `${target}.d.ts`, `${target}/index.d.ts`].some(isFile)) {
        brokenImports.push(`${filePath}: ${importPath}`);
      }
    }
  }

  if (brokenImports.length > 0) {
    throw new Error(`Imports in type files that lead nowhere:\n${brokenImports.join("\n")}`);
  }
}

function toRelativeImportPath(fromFileName: string, toFileName: string): string {
  let relativePath = path.posix.relative(path.posix.dirname(fromFileName), toFileName);

  if (!relativePath.startsWith(".")) {
    relativePath = `./${relativePath}`;
  }

  return relativePath;
}

function getInterUiPackageDirectory(): string {
  return path.dirname(requireFromHelper.resolve("inter-ui/package.json"));
}

function getInterFontCss(): string {
  const cssPath = path.resolve(__dirname, "../src/assets/css/fonts/inter.font.css");
  let css = fs.readFileSync(cssPath, "utf-8");

  for (const fontName of interFontNames) {
    css = css.replaceAll(
      `~inter-ui/Inter (web)/${fontName}.var.woff2?v=3.19`,
      `./${interFontOutputDirectory}/${fontName}.woff2`,
    );
  }

  if (css.includes("~inter-ui")) {
    throw new Error("The generated font CSS still contains unresolved inter-ui asset references.");
  }

  return css;
}

function readFileAsUint8Array(filePath: string): Uint8Array<ArrayBuffer> {
  const buffer = fs.readFileSync(filePath);
  const bytes = new Uint8Array(buffer.byteLength);
  bytes.set(buffer);

  return bytes;
}

/**
 * Emits dist/fonts.css, which backs the public "./font.css" export, plus
 * its WOFF2 files without passing font URLs through Vite library mode.
 */
export function emitInterFontAssets(): Plugin {
  return {
    name: "emit-inter-font-assets",
    apply: (config, { command }) => {
      return command === "build" && !!config.build?.lib;
    },
    generateBundle() {
      const fontCssFileName = "fonts.css";
      const interUiPackageDirectory = getInterUiPackageDirectory();

      this.emitFile({
        type: "asset",
        fileName: fontCssFileName,
        source: getInterFontCss(),
      });

      for (const fontName of interFontNames) {
        this.emitFile({
          type: "asset",
          fileName: `${interFontOutputDirectory}/${fontName}.woff2`,
          source: readFileAsUint8Array(
            path.join(interUiPackageDirectory, `Inter (web)/${fontName}.var.woff2`),
          ),
        });
      }

      this.emitFile({
        type: "asset",
        fileName: `${interFontOutputDirectory}/LICENSE.txt`,
        source: fs.readFileSync(path.join(interUiPackageDirectory, "LICENSE.txt"), "utf-8"),
      });
    },
  };
}

/**
 * Vite/Rollup plugin to inject CSS imports into JS chunks during build.
 * Ensures that any CSS imported by a chunk is also imported at runtime.
 */
export function libInjectCss(): Plugin {
  return {
    name: "lib-inject-css",
    apply: (config, { command }) => {
      return command === "build" && !!config.build?.lib;
    },
    enforce: "post",
    generateBundle(_options, bundle) {
      for (const key in bundle) {
        const chunk = bundle[key];

        // Only process JS chunks
        if (chunk.type === "chunk") {
          const jsFileName = chunk.fileName; // e.g., "esm/MtButton.js"
          let cssFileName = "";

          // 1. Try to get the CSS filename from Vite's metadata
          if (chunk.viteMetadata?.importedCss.size) {
            cssFileName = Array.from(chunk.viteMetadata.importedCss)[0];
          }

          // 2. Fallback: Predict the CSS name based on your file structure
          if (!cssFileName) {
            // Get base name: "MtButton"
            const baseName = path.basename(jsFileName, path.extname(jsFileName));

            // Convert PascalCase to kebab-case: "MtButton" -> "mt-button"
            const kebabName = baseName.replace(/([a-z0-9])([A-Z])/g, "$1-$2").toLowerCase();

            // Expected CSS file at root: "mt-button.css"
            const expectedCss = `${kebabName}.css`;

            // Check if this file actually exists in the bundle
            if (bundle[expectedCss]) {
              cssFileName = expectedCss;
            }
          }

          // 3. Inject the import if a matching CSS file was found
          if (cssFileName) {
            const relativePath = toRelativeImportPath(jsFileName, cssFileName);
            const importStatement = `import '${relativePath}';`;

            if (!chunk.code.includes(importStatement)) {
              chunk.code = `${importStatement}\n${chunk.code}`;
            }
          }
        }
      }
    },
  };
}
