import type { SizeLimitConfig } from "size-limit";
import { external } from "./vite.config";

const ignore = [...external];

module.exports = [
  {
    path: "dist/esm/index.js",
    limit: "1000 kb",
    name: "index.js",
    ignore: ignore,
  },
  {
    path: "dist/esm/index.js",
    import: "{ MtButton }",
    name: "MtButton",
    limit: "40 kb",
    ignore: ignore,
  },
  {
    path: "dist/esm/MtButton.js",
    name: "MtButton direct import",
    limit: "3 kb",
    ignore: ignore,
  },
  {
    path: "dist/esm/index.js",
    import: "{ MtCard }",
    name: "MtCard",
    limit: "250 kb",
    ignore: ignore,
  },
  {
    path: "dist/esm/MtCard.js",
    name: "MtCard direct import",
    limit: "220 kb",
    ignore: ignore,
  },
  {
    path: "dist/esm/index.js",
    import: "{ MtIcon }",
    name: "MtIcon",
    limit: "210 kb",
    ignore: ignore,
  },
  {
    path: "dist/esm/index.js",
    import: "{ MtTextEditor }",
    name: "MtTextEditor",
    limit: "815 kb",
    ignore: ignore,
  },
  {
    path: "dist/esm/index.js",
    import: "{ MtDataTable }",
    name: "MtDataTable",
    limit: "270 kb",
    ignore: ignore,
  },
] satisfies SizeLimitConfig;
