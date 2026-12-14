---
"@shopware-ag/meteor-tokens": minor
---

Replace the color primitives with nine new palettes: brand, neutral, red, orange, yellow, green, cyan, purple and pink, with 20 steps each from 50 to 1900, plus `--color-white`. A step has the same lightness in every hue. The palettes zinc, slate, blue, pumpkin and emerald are removed, and a step that kept its name, such as `--color-red-500`, now holds a different color. Primitives are not a stable API; use the semantic tokens in product code. The [upgrade guide](https://meteor.shopware.com/documentation/getting-started/new-colors) lists the new primitive for every old one.
