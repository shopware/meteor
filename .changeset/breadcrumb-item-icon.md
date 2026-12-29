---
"@shopware-ag/meteor-component-library": minor
---

Add an `icon` to `BreadcrumbItem` that shows an icon in front of the item's label, always in the regular variant and sized to the breadcrumb's `size`. The label now renders in its own `span` inside the link or the current-page element. Add a `showCurrent` prop to `mt-breadcrumb`, which is on by default. Set to `false`, it visually hides the current page and the separator before it, while both keep their space.
