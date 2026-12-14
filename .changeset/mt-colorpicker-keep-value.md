---
"@shopware-ag/meteor-component-library": minor
---

Fix `mt-colorpicker` slightly shifting colors entered in the hex and RGB fields and changing its value when opened.

Without `apply-mode`, opening `mt-colorpicker` no longer converts its value to the format set in `color-output`: the value is converted and emitted only when the user changes the color. With `apply-mode`, Apply still emits the value in that format, even if the color was not changed. With `color-output="hsl"`, emitted values now have up to two decimal places, for example `hsl(300, 92%, 50.98%)` instead of `hsl(300, 92%, 51%)`.
