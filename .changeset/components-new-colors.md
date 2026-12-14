---
"@shopware-ag/meteor-component-library": minor
---

Use the new Meteor color palettes. Every component picks up the new values of the semantic color tokens in light and dark mode. mt-file-icon takes the colors of the PDF, Word and Excel formats from the new palettes. Everything that floats above the page now uses the raised surface (`--color-elevation-surface-raised`): mt-action-menu, mt-popover, the result lists of mt-select and of the unit select, the flyouts of mt-datepicker and mt-colorpicker, and the tooltip of mt-chart. In dark mode they share one background that is lighter than the page; in light mode nothing changes. mt-popover also gets the secondary border the others have. A critical mt-action-menu-item shows the critical background when it is hovered or focused, like a critical mt-popover-item.
