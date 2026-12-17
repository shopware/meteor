---
"@shopware-ag/meteor-tokens": minor
---

Add `@shopware-ag/meteor-tokens/tokens.css` with both themes in one file, and `@shopware-ag/meteor-tokens/tailwind/tokens` for the Tailwind theme. The `administration` paths keep working.

Publish the token files in the Design Tokens format 2025.10 under `@shopware-ag/meteor-tokens/tokens/*`. `foundation/primitives.json` now points at the new primitives file, where a color is an object with OKLCH components and a hex value, not a hex string.
