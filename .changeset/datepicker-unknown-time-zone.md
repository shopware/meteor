---
"@shopware-ag/meteor-component-library": patch
---

Treat a time zone that does not exist, such as a misspelled name, as UTC in `mt-datepicker`, and warn about it in the console. The picker used to show an empty value for it. An empty `time-zone` still stands for the time zone of the browser, and the time zone hint now names that time zone instead of "UTC".
