---
title: App Header
description: The main navigation of an application in its header, which moves into a drawer when the header is narrow.
---

::warning
**Experimental:** This component is in a testing phase, and its API and behavior are not stable yet. Props, events, slots, visual behavior, or accessibility details may change without notice, and the component may be removed at any time.
::

::component-example{name="app-header-basic-example" fullWidth}
::

## Usage

**App Header** shows the main navigation of an application side by side, between the `header-start` slot and the `actions` and `header-end` slots. Put it into the `header` slot of [**App**](/components/app). For a navigation in a sidebar instead, use [**App Sidebar**](/components/app-sidebar).

```ts
import { MtAppHeader } from "@shopware-ag/meteor-component-library";
```

Pass the navigation as `sections` with their `items`, the same way as for [**Navigation**](/components/navigation). The navigation highlights the current page on its own. `active-item`, `link-component`, `aria-label`, the `suffix` slot and the `item-click` event work as in **Navigation**. The `header-start` slot suits a [**Brand**](/components/brand), the `actions` slot buttons such as the notifications, and the `header-end` slot a [**User Menu**](/components/user-menu).

When the header is narrower than `breakpoint` (1024px by default), it switches to the mobile layout: it shows a button at its start and the actions. The navigation and the `header-start` and `header-end` slots move into a drawer that the button opens.

## Examples

### Mobile layout

Each slot receives `isMobile`, which is `true` in the mobile layout. This example uses it to show a compact [**User Menu**](/components/user-menu) in the header and the full one in the drawer.

::component-example{name="app-header-mobile-example" fullWidth}
::

The actions stay in the header, but they also receive `isMobile`, for example to show fewer buttons in the mobile layout.

## API reference

:component-api

## Best practices

::do-dont{vertical}
#do

- With long labels or many top-level items, raise `breakpoint`, so the header switches to the drawer before the navigation has to scroll.
- Plan how the content of the `actions` slot behaves on narrow screens. It stays in the header in the mobile layout, and **App Header** doesn't shrink or hide it, so adapt it yourself, for example with `isMobile`.

#dont

- Do not use **App Header** and [**App Sidebar**](/components/app-sidebar) together. They are two ways to show the same navigation.
- Do not override the styles or the structure of **App Header** to fit another use case. When your application needs a different header, build your own and handle its layout, responsive behavior and drawer yourself.

::

## Behavior

- When the items don't fit, the navigation scrolls sideways.
- In the `header` slot of [**App**](/components/app), **App Header** shows the triggers of the shell's navigation and sidebar instead of the pages, unless an [**App Panel Trigger**](/components/app-panel-trigger) shows them.
- `breakpoint` compares the width of the header, not the width of the window. Set it to `0` to keep everything in the header.

## Accessibility

- **App Header** adds no landmark of its own, because it sits inside the header landmark of [**App**](/components/app).
- The navigation is a navigation landmark, named "Main" or by `aria-label`.
- Tab moves from the `header-start` slot through the navigation to the actions and the `header-end` slot. Inside the navigation, the keys work as in a horizontal [**Navigation**](/components/navigation#accessibility).
- While the navigation is wider than the space, the area that scrolls is a tab stop of its own before the items.
- The button of the drawer is named "Toggle Navigation" and tells whether the drawer is open. Enter or Space opens the drawer and moves the focus into it.
- The drawer is a dialog named "Navigation". While it is open, Tab stays inside it and the rest of the page can't be reached. Escape closes it, and closing it returns the focus to the button.

## Related components

- [**App**](/components/app): for the shell whose `header` slot holds **App Header**.
- [**App Sidebar**](/components/app-sidebar): for the main navigation in a sidebar instead.
- [**Navigation**](/components/navigation): for the navigation that **App Header** shows.
