---
"@shopware-ag/meteor-component-library": patch
---

Fix `mt-datepicker` with `date-type="time"` failing to render when its value is a `Date` object. It shows the same time as for the ISO string of that `Date`, which is its time in UTC.
