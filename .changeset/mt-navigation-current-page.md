---
"@shopware-ag/meteor-component-library": minor
---

With Vue Router, `mt-navigation` now highlights the item of the current page on its own: the item whose `to` points to the current route or to a page above it, the most specific one when several do. This applies on every page where neither `active` nor `active-item` names an item, so navigations that set the active item themselves start highlighting an item on pages where they set none.
