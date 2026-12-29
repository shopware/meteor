import path from "path";
import { fileURLToPath, URL } from "node:url";

import { defineConfig } from "vite";
import vue from "@vitejs/plugin-vue";
// @ts-expect-error - not typed
import svg from "vite-plugin-svgstring";
import dts from "vite-plugin-dts";
import {
  checkTypeImports,
  emitInterFontAssets,
  getAllComponents,
  libInjectCss,
  writeComponentTypeEntries,
} from "./build/helper";

// Get all components and their paths
const allComponents = getAllComponents();

export const external = ["vue", "apexcharts", "vue-i18n"];

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [
    // Drops template comments in development too, as the production build does, so a comment can't
    // turn a single-root template into a fragment in Storybook and the tests. Consumer templates keep
    // their comments in development, so test how components handle them with runtime template strings.
    vue({ template: { compilerOptions: { comments: false } } }),
    svg(),
    dts({
      outDir: ["dist/esm", "dist/common"],
      cleanVueFileName: true,
      copyDtsFiles: true,
      tsconfigPath: path.resolve(__dirname, "tsconfig.vitest.json"),
      compilerOptions: {
        composite: false,
      },
      include: [
        "env.d.ts",
        "src/**/*",
        "src/**/*.vue",
        "src/**/*.ts",
        "src/**/*.js",
        "src/**/*.json",
      ],
      exclude: [
        "node_modules",
        "**/*.stories.ts",
        "**/*.spec.ts",
        "**/*.spec.js",
        "**/__tests__/**",
      ],
      afterBuild: (typeFiles) => {
        writeComponentTypeEntries(allComponents);
        checkTypeImports(typeFiles);
      },
    }),
    libInjectCss(),
    emitInterFontAssets(),
  ],
  resolve: {
    alias: [
      {
        find: "@",
        replacement: fileURLToPath(new URL("./src", import.meta.url)),
      },
      {
        // this is required for the SCSS modules
        find: /^~(.*)$/,
        replacement: "$1",
      },
    ],
  },
  build: {
    sourcemap: false,
    // CSS must go through esbuild so the native CSS nesting in our styles is
    // flattened for browsers without nesting support; Vite only applies
    // cssTarget inside the minify step. JS stays unminified on purpose —
    // consumers' bundlers minify it, and readable output helps debugging.
    cssMinify: true,
    cssTarget: ["chrome87", "firefox78", "safari14", "edge88"],
    minify: false,
    lib: {
      entry: {
        index: path.resolve(__dirname, "src/index.ts"),
        fonts: path.resolve(__dirname, "src/fonts.ts"),
        ...allComponents,
      },
      formats: ["es", "cjs"],
      fileName: (format, entryName) => `${format === "es" ? "esm" : "common"}/${entryName}.js`,
    },
    cssCodeSplit: true,
    rollupOptions: {
      external: external,
      output: {
        globals: {
          vue: "Vue",
        },
      },
    },
  },
});
