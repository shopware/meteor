---
"@shopware-ag/meteor-component-library": patch
---

Fix the clear button of `mt-datepicker` submitting the form around it. Pressing Enter in another field of that form also cleared the picker, because the clear button was the first button of the form that could submit it.
