---
"@shopware-ag/meteor-component-library": minor
---

Use the shadow tokens. `mt-card`, `mt-modal`, `mt-snackbar`, the tooltip of `mt-chart` and everything that floats (menus, popovers, select lists, pickers, the floating toolbar of `mt-text-editor`) have a ring (`--shadow-ring`) in place of their border and take their shadow from a token. Cards and modals get a shadow for the first time. Tooltips and toasts take their shadow from a token as well.

A style that sets `border` on one of these elements, such as `border: none` on a card, has to set `box-shadow` now.
