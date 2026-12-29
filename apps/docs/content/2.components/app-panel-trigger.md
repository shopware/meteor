---
title: App Panel Trigger
description: The button that opens and closes the navigation or the sidebar of App, for placing it yourself.
---

::warning
**Experimental:** This component is in a testing phase, and its API and behavior are not stable yet. Props, events, slots, visual behavior, or accessibility details may change without notice, and the component may be removed at any time.
::

::component-example{name="app-panel-trigger-basic-example" fullWidth inset}
::

## Usage

[**Page**](/components/page) and [**App Header**](/components/app-header) show the triggers of the navigation and the sidebar of [**App**](/components/app) for you. Use **App Panel Trigger** when neither does, for example in your own header. Set `panel` to the panel it opens and closes. It renders only the button, so spacing and dividers are up to you.

```ts
import { MtAppPanelTrigger } from "@shopware-ag/meteor-component-library";
```

## API reference

:component-api

## Best practices

::do-dont{vertical}
#do

- Place a trigger for every panel of the shell in a header that replaces **App Header**, so the panels can be opened once they are closed or turned into drawers.
- Render the trigger only where it makes sense, for example only while its panel has content.

#dont

- Do not use **App Panel Trigger** as the close button inside its own panel. Use a [**Button**](/components/button) that calls `close()` from [`useApp()`](/utilities/composables/use-app), so it says what it does.

::

## Behavior

- The trigger always shows, wherever and as often as you place it, even while its panel is empty or hidden.
- While it is shown, **Page** and **App Header** leave out their own trigger for that panel.
- A trigger inside the panel it controls hides with the panel, so **Page** and **App Header** keep theirs.
- Outside of **App**, it renders nothing.

## Accessibility

- The trigger is named "Toggle" and the `label` of its [**Panel**](/components/panel), or "Navigation" and "Sidebar" by default, and tells whether its panel is open.
- Enter or Space opens and closes the panel. In the desktop layout, the focus stays on the trigger. In the mobile layout, it moves into the drawer, and Escape closes the drawer and returns the focus to the trigger.

## Related components

- [**App Header**](/components/app-header): for a header that shows the triggers on its own.
- [**Page**](/components/page): for a page header that shows the triggers when the shell's header doesn't.
