---
"@shopware-ag/meteor-tokens": minor
---

Add a contrast mode for the light and the dark theme. It follows the system setting `prefers-contrast: more`; `data-contrast="more"` turns it on and `data-contrast="no-preference"` on the root element turns it off. In this mode colored text reaches a contrast of 4.5:1 on every neutral fill, and the border of form controls (`--color-border-primary-default`) 3:1 on every surface and neutral background, in both themes. The decorative border (`--color-border-secondary-default`) gets stronger as well.

`@shopware-ag/meteor-tokens/tokens.css` and the Tailwind theme include the mode. If you load the themes through `administration/light.css` and `administration/dark.css`, import the new `@shopware-ag/meteor-tokens/contrast.css` as well. The token files `light-contrast.tokens.json` and `dark-contrast.tokens.json` hold the tokens the mode changes.
