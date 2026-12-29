---
"@shopware-ag/meteor-component-library": minor
---

Rename the experimental `mt-nav` component to `mt-navigation`. Import it as `MtNavigation` instead of `MtNav`. Its CSS classes and custom properties now start with `mt-navigation` instead of `mt-nav`, and its types are renamed to match: `NavItem`, `NavSection`, `NavLinkComponent` and `NavLinkTarget` are now `NavigationItem`, `NavigationSection`, `NavigationLinkComponent` and `NavigationLinkTarget`.

Parts of its API are renamed as well:

- The prop `label` is now `ariaLabel`.
- The prop `isActive`, which takes a function, is replaced by `activeItem`, which takes the `id` of the active item. The type `NavActiveMatcher` is removed.
- The `header` of a section is now its `heading`.
- The event `navigate` is now `item-click`.

Three CSS classes change by more than their prefix:

- `mt-nav__section-header` is now `mt-navigation__section-heading`.
- `is--child-active` is now `has--active-child`.
- `mt-nav__link-expand-icon-box` is removed.

An item now has its own background while it is pressed.
