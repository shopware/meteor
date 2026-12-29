---
title: Page
description: The frame of a page in an application, with a header for the breadcrumb and the actions, the content and up to two panels.
---

::warning
**Experimental:** This component is in a testing phase, and its API and behavior are not stable yet. Props, events, slots, visual behavior, or accessibility details may change without notice, and the component may be removed at any time.
::

::component-example{name="page-basic-example" fullWidth inset}
::

## Usage

**Page** frames one page of an application, usually a route in the content of [**App**](/components/app). Its header shows the [**Breadcrumb**](/components/breadcrumb) and the actions of the page and stays in place, while the content and the panels next to it scroll on their own. The page fills its container, so it needs a parent with a height.

```ts
import { MtPage, type BreadcrumbItem } from "@shopware-ag/meteor-component-library";
```

Pass the trail from the root to the page as `breadcrumbs`. The last item is the page itself: its label becomes the `<h1>` of the page. `width` limits the content to a centered maximum width, with the same sizes as [**Container**](/components/container). Put a [**Content Header**](/components/content-header) at the top of the content for the heading of what the page shows.

## Examples

### Panels

The `panel-start` and `panel-end` slots add panels next to the content. A page narrower than `breakpoint` (960px by default) uses the mobile layout, in which the panels become drawers that open from triggers in the header. [`usePage()`](/utilities/composables/use-page) and a template ref on the page open and close the panels from code. Drag the corner of the box to try it.

::component-example{name="page-panels-example" fullWidth inset}
::

### Close button

`closable` adds a close button at the start of the header, for full-screen views that hide the navigation of [**App**](/components/app). With Vue Router, the button goes back to the previous page of the application, or up the breadcrumb when the page was opened directly, and to `/` when the breadcrumb leads nowhere. Listen to `close` to handle it yourself, as this example does, for example in an application without Vue Router.

::component-example{name="page-closable-example" fullWidth inset}
::

## API reference

:component-api

## Best practices

::do-dont{vertical}
#do

- Use one **Page** per route, and end its `breadcrumbs` with the page itself.
- Keep the actions in the header to the few that concern the whole page, such as saving.
- Put a [**Panel**](/components/panel) with a `label` directly into the `panel-start` and `panel-end` slots, and its content into an `<aside>` with the same name.

#dont

- Do not nest pages or put a **Page** into a panel.
- Do not use `closable` on pages that are reachable from the navigation; it is for full-screen views that hide it.

::

## Behavior

- While the heading of a [**Content Header**](/components/content-header) is on screen, the breadcrumb hides its current page, so the name isn't shown twice.
- On a page narrower than 640px, the header shows only the current page instead of the whole breadcrumb.
- With a **Content Header** in the content, a header that shows nothing but the current page is left out, because it would only repeat the heading. Actions, a close button or a trigger keep the header.
- Inside [**App**](/components/app), the header also shows the triggers of the shell's navigation and sidebar, unless [**App Header**](/components/app-header) or an [**App Panel Trigger**](/components/app-panel-trigger) shows them.
- `breakpoint` is measured on the width of the page, not of the viewport, so the page also uses the mobile layout next to an open sidebar on a large screen.
- With Vue Router, a navigation to another path closes the open drawer of a panel and shows the content from its top, or from the element of its URL hash. A change of only the query or the hash keeps the drawer open.
- Without Vue Router and without a `close` listener, the close button does nothing.

## Accessibility

- The label of the last breadcrumb item is the `<h1>` of the page. It is visually hidden, because the breadcrumb shows it.
- Tab moves through the header, the start panel, the content and the end panel.
- The arrow keys, Page Up and Page Down scroll the content while the focus is inside it. Content without a control, such as plain text, takes the focus itself while there is more to scroll.
- The panels add no landmark of their own, so their content brings one, such as an `<aside>` named after it.
- The drawers of the panels and their triggers are named by the `label` of their [**Panel**](/components/panel). Without it, they are named "Start panel" and "End panel".
- While a drawer is open, Tab stays inside it. Escape closes it and returns the focus to its trigger.
- The close button is named "Close". This name and the defaults of the panel labels are translated for English and German.

## Related components

- [**App**](/components/app): for the shell around the pages.
- [**Panel**](/components/panel): for the label, the trigger icon and the width of the panels.
- [**Content Header**](/components/content-header): for the heading, the actions and the details of what the page shows.
- [**Breadcrumb**](/components/breadcrumb): for the trail in the header.
- [**Container**](/components/container): for limiting the width of content outside of a page.
