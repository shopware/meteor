---
"@shopware-ag/meteor-component-library": patch
---

Fix the invalid `@media speech` rule in the `mt-tabs` styles, which made esbuild warn about a CSS syntax error when minifying the built CSS.
