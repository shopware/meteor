---
"@shopware-ag/meteor-component-library": minor
---

Use the shadow tokens. mt-card and mt-modal now have a shadow (`--shadow-card`, `--shadow-modal`) and a ring (`--shadow-ring`) in place of their border. Everything that floats takes the ring and `--shadow-popover` in place of its border and its own shadow: mt-action-menu, mt-popover, the result lists of mt-select and of the unit select, the flyouts of mt-datepicker and mt-colorpicker, and the floating toolbar of mt-text-editor. The tooltip of mt-chart and mt-snackbar take the ring with `--shadow-m` and `--shadow-xl`. mt-tooltip and the tooltip directive use `--shadow-m`, mt-toast uses `--shadow-xl`.

These elements no longer have a border, so their content is one pixel wider on every side. A style that sets `border` or `box-shadow` on one of them, for example `border: none` on a card, should set `box-shadow` now.
