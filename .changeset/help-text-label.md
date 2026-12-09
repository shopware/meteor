---
"@shopware-ag/meteor-component-library": minor
---

Add a `label` prop to `mt-help-text`. When set, the trigger shows that text with a dotted underline instead of the help icon and reveals the tooltip on hover or focus. Clicking the trigger or pressing Enter or Space on it now opens the tooltip instead of closing it. On a touch screen, a tap elsewhere closes it again. Attributes and listeners passed to `mt-help-text` now apply to the trigger only and no longer to the tooltip as well. An `id` or `aria-describedby` passed to `mt-help-text` no longer breaks its tooltip. The icon trigger now has the accessible name "Help".
