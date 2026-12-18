---
"@shopware-ag/meteor-component-library": patch
---

The package no longer ships the type declarations of five test and story helpers, for example `dist/esm/_internal/test-helper.d.ts`. They had no JavaScript file in the package, so nothing could import them. The package now includes the license file.
