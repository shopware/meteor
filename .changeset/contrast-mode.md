---
"@shopware-ag/meteor-tokens": minor
---

Add a contrast mode for both themes. It follows `prefers-contrast: more`; `data-contrast="more"` turns it on and `data-contrast="no-preference"` on the root element turns it off. In this mode colored text reaches 4.5:1 on every neutral fill and the border of form controls 3:1.

`tokens.css` and the Tailwind theme include the mode. With `administration/light.css` and `administration/dark.css`, import the new `contrast.css` as well.
