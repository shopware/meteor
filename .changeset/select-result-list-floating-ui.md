---
"@shopware-ag/meteor-component-library": patch
---

Fix the dropdown of `mt-select`, `mt-entity-select` and `mt-theme-select` running off the bottom of the viewport while the page scrolls. The dropdown kept the side it opened on. It is now rendered with `mt-floating-ui` and flips above the field as soon as the space below runs out.

The teleported dropdown is now `.mt-floating-ui__content` and carries the classes passed through `popoverClasses`. Styles and end-to-end selectors that match `.mt-popover-deprecated__wrapper` or its `--placement-bottom-outside` modifier no longer apply. `.mt-floating-ui--top` marks a dropdown below the field, `.mt-floating-ui--bottom` one above it.
