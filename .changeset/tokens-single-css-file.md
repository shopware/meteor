---
"@shopware-ag/meteor-tokens": minor
---

Add `@shopware-ag/meteor-tokens/tokens.css`, one file with the semantic tokens of the light and the dark theme, and `@shopware-ag/meteor-tokens/tailwind/tokens` for the Tailwind theme. The paths `administration/light.css`, `administration/dark.css` and `tailwind/administration` keep working.

Publish the token files in the Design Tokens format 2025.10 under `@shopware-ag/meteor-tokens/tokens/*`, with a resolver file for the themes. `@shopware-ag/meteor-tokens/foundation/primitives.json` now points at the new primitives file, in which a color value is an object with OKLCH components and a hex value instead of a hex string.
