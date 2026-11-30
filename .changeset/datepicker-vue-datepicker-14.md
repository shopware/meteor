---
"@shopware-ag/meteor-component-library": major
---

Upgrade `@vuepic/vue-datepicker`, which `mt-datepicker` is built on, from v12 to v14.1.0. The picker looks and behaves as before. Styles that override the classes of the library need an update: all its class names now use dashes instead of underscores, for example `.dp__menu` is now `.dp--menu` and `.dp__cell_inner` is now `.dp--cell-inner`. The input now has the role `combobox`, which tells assistive technology that it opens a calendar. The week still starts on Monday in every language.

A day whose midnight is skipped by a clock change, such as April 26, 2024 in `Africa/Cairo`, can now be picked and typed in a browser in any time zone. It used to be read as the day before when the browser was in a time zone west of the picker's.

A bug of v14.1.0 that closes the calendar after the first day of a range is patched until the library fixes it.
