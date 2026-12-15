---
title: Navigation
description: The main navigation of an application, with sections of items that can nest up to three levels.
---

::warning
**Experimental:** This component is in a testing phase, and its API and behavior are not stable yet. Props, events, slots, visual behavior, or accessibility details may change without notice, and the component may be removed at any time.
::

::component-example{name="navigation-basic-example"}
::

## Usage

**Navigation** is the main navigation of an application, such as the menu in the `navigation` slot of [**App**](/components/app). It shows sections of items with icons, where an item either links to a page or opens the items nested below it, and it highlights the current page.

```ts
import { MtNavigation, type NavigationItem, type NavigationSection } from "@shopware-ag/meteor-component-library";
```

Pass the navigation as `sections`, each with an optional `header` and its `items`. An item either links to a page or holds nested items, never both, and the `NavigationItem` type only allows one of them:

- An item with a `to` renders through `link-component`, which is `router-link` by default. An item with an `href` renders as a plain anchor with an external-link icon after its label.
- An item with `children` is a button that opens and closes its nested items.

**Navigation** highlights the current page on its own: the item whose `to` leads to the current route of Vue Router or to a page above it, so `/products` is also highlighted on `/products/1`. Set `active` on an item, or pass `is-active`, only for the pages it can't find this way.

## Examples

### Sections

Give a section a `header` to group its items under a title.

::component-example{name="navigation-sections-example"}
::

### Suffix

The `suffix` slot renders after the label of every item and receives the item as `item`, for example for a badge with a counter.

::component-example{name="navigation-suffix-example"}
::

### Horizontal

With `orientation="horizontal"`, the top-level items run in a line, for example in the header of an application. An item with nested items opens them in a panel below it.

::component-example{name="navigation-horizontal-example"}
::

## API reference

:component-api

## Best practices

::do-dont{vertical}
#do

- Give every top-level item an icon, and keep the labels short.
- Let **Navigation** find the current page. Use `active` or `is-active` only for the pages it can't find.
- Give a vertical **Navigation** a fixed width, for example `15rem` in the `navigation` slot of [**App**](/components/app), and put it into a container that scrolls, such as [**Scroll Area**](/utilities/components/scroll-area).

#dont

- Do not nest items deeper than three levels.
- Do not put actions that don't navigate, such as "Log out", into the navigation.

::

## Behavior

- Items nest through `children`, up to three levels in total. Icons are shown on top-level items only. `icon` takes the name without a style, such as `products`: the icon shows in the regular style, and in the solid style while the item or one below it is the current page.
- When several items lead to the current route, the one with the longest path is the current page. An item that links to `/` only matches the home page itself. The query, the hash, upper and lower case and a trailing slash don't count.
- **Navigation** can't find a page whose address is not below the `to` of its item, a page behind a redirect or an alias, or the right one of two items with the same path. Items with an `href` are never matched, and without Vue Router no item is. Mark these pages with `active` on the item, or with `is-active`, a function that tells whether an item is the current page. While an item is marked this way, the route is not used.
- The top-level item that holds the current page opens on its own. Opening another top-level item closes the others, except the one holding the current page.
- `navigate` is emitted when an item with a `to` or an `href` is clicked. Items that open nested items don't emit it.
- **Navigation** grows with its items and doesn't scroll on its own. When the items don't fit, the container around it scrolls.
- In a horizontal **Navigation**, a panel opens right away when the pointer rests on its item, and when the item is clicked, tapped or activated with Enter or Space. Only one panel is open at a time. It closes when the pointer leaves the item and the panel, when a link in it is chosen and when the focus moves out of it.

## Accessibility

- **Navigation** is a `<nav>` landmark named by `label`, which defaults to "Main". Screen readers add the role, so they announce it as "Main, navigation". Pass another `label` when a page has more than one **Navigation**, such as "Settings".
- The current page carries `aria-current="page"`, and items that open nested items announce whether they are expanded. An item with `target="_blank"` adds "(opens in a new tab)" to its name for screen readers. In a horizontal **Navigation**, the item also points to its panel with `aria-controls` while the panel is open.
- The items can be reached with the Tab key. The arrow keys move between the visible items, Up and Down in a vertical **Navigation** and Left and Right in a horizontal one, and Home and End move to the first and the last item.
- In a horizontal **Navigation**, Tab moves from an item into its open panel and from the end of the panel on to the next item, as if the panel followed its item on the page. Down moves into the open panel, Up and Down move between its items, and Escape closes it and returns the focus to its item.

## Related components

- [**App**](/components/app): for the shell whose `navigation` slot holds **Navigation**.
- [**App Header**](/components/app-header): for the main navigation in the header of an application.
- [**App Sidebar**](/components/app-sidebar): for the main navigation in a sidebar of an application.
- [**Breadcrumb**](/components/breadcrumb): for the path to the current page inside a page.
- [**Tabs**](/components/tabs): for switching between sections of the same page.
