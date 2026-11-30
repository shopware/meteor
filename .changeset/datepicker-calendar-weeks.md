---
"@shopware-ag/meteor-component-library": patch
---

Show every day of the month in the calendar of `mt-datepicker` when the `time-zone` of the picker is west of the browser's, for example the default `UTC` in a browser in Europe. The calendar used to leave out the last day of a month that ends on a Monday, so that day could not be picked, and it showed an extra week of the previous month above a month that starts on a Monday. The underlying `@vuepic/vue-datepicker` worked out the first and the last day of the month in the browser's time zone. Its version 14.1.0, which `mt-datepicker` now uses, works in the picker's time zone.
