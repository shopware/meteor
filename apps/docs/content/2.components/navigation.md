---
title: Navigation
description: A list of links to pages, grouped in sections, with items that can nest up to three levels.
---

::warning
**Experimental:** This component is in a testing phase, and its API and behavior are not stable yet. Props, events, slots, visual behavior, or accessibility details may change without notice, and the component may be removed at any time.
::

::component-example{name="navigation-basic-example"}
::

## Usage

**Navigation** shows sections of items with icons, where an item either links to a page or opens the items nested below it, and it highlights the current page. Use it inside the content, such as for the groups of a settings page, or to build a header or a sidebar of your own. For the main navigation of [**App**](/components/app), use [**App Sidebar**](/components/app-sidebar) or [**App Header**](/components/app-header), which show a **Navigation** for you.

```ts
import { MtNavigation, type NavigationItem, type NavigationSection } from "@shopware-ag/meteor-component-library";
```

Pass the navigation as `sections`, each with an optional `heading` and its `items`. An item either links to a page or holds nested items, never both, and the `NavigationItem` type only allows one of them:

- An item with a `to` renders through `link-component`, which is `router-link` by default. An item with an `href` renders as a plain anchor with an external-link icon after its label.
- An item with `children` is a button that opens and closes its nested items.

**Navigation** highlights the current page on its own: the item whose `to` leads to the current route of Vue Router or to a page above it, so `/products` is also highlighted on `/products/1`. Only for the pages it can't find this way, set `active` on an item, or give the item a unique `id` and pass that `id` as `active-item`.

## Examples

### Sections

Give a section a `heading` to name the group of its items.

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
- Let **Navigation** find the current page. Use `active` or `active-item` only for the pages it can't find.
- Use **App Sidebar** or **App Header** for the main navigation of **App**. They handle the width, the scrolling and the drawer of the navigation.
- In a sidebar of your own, give a vertical **Navigation** a fixed width and put it into a container that scrolls, such as [**Scroll Area**](/utilities/components/scroll-area).

#dont

- Do not nest items deeper than three levels.
- Do not put actions that don't navigate, such as "Log out", into the navigation.

::

## Behavior

- `icon` takes the name without a style, such as `products`. Only top-level items show their icon.
- When several items lead to the current route, the one with the longest path is the current page. An item that links to `/` only matches the home page itself.
- **Navigation** can't find a page whose address is not below the `to` of its item, and it never matches an item with an `href`. Without Vue Router, it finds no page. Mark these pages with `active` on the item or with `active-item`. While an item is marked this way, the route is not used.
- The top-level item that holds the current page opens on its own.

## Accessibility

- **Navigation** is a `<nav>` landmark named by `aria-label`, which defaults to "Main". Screen readers add the role, so they announce it as "Main, navigation". Pass another `aria-label` when a page has more than one **Navigation**, such as "Settings".
- The current page carries `aria-current="page"`, and items that open nested items announce whether they are expanded. An item with `target="_blank"` adds "(opens in a new tab)" to its name for screen readers. In a horizontal **Navigation**, the item also points to its panel with `aria-controls` while the panel is open.
- The items can be reached with the Tab key. The arrow keys move between the visible items, Up and Down in a vertical **Navigation** and Left and Right in a horizontal one, and Home and End move to the first and the last item.
- In a horizontal **Navigation**, Tab moves from an item into its open panel and from the end of the panel on to the next item, as if the panel followed its item on the page. Down moves into the open panel, Up and Down move between its items, and Escape closes it and returns the focus to its item.

## Related components

- [**App Sidebar**](/components/app-sidebar): for the main navigation of **App** in a sidebar.
- [**App Header**](/components/app-header): for the main navigation of **App** in its header.
- [**Breadcrumb**](/components/breadcrumb): for the path to the current page inside a page.
- [**Tabs**](/components/tabs): for switching between sections of the same page.
