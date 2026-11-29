---
"@shopware-ag/meteor-component-library": patch
---

Read a plain day such as `2024-03-20` given as `min-date` or `max-date` of `mt-datepicker` as that day in the configured `time-zone`. It used to be read as midnight UTC: in a `time-zone` behind UTC both limits were a day early, and a picker with a time could not go past that moment on the day of `max-date`. The whole day can be picked now, from the first moment of `min-date` to the last moment of `max-date`.
