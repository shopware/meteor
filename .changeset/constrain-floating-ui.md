---
"@shopware-ag/meteor-component-library": minor
---

Add `constrainToViewport` to `mt-floating-ui`. It is disabled by default; when enabled, floating content flips and shifts to stay at least 16 pixels within the viewport. The default slot receives the available space as `availableWidth` and `availableHeight`, also set as the CSS variables `--mt-floating-ui-available-width` and `--mt-floating-ui-available-height`, so consumers can limit and scroll their own content.
