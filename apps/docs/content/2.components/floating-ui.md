---
title: Floating UI
description: A low-level primitive for building custom popover-style surfaces that anchor to a trigger, reposition automatically, and close on outside click.
---

::component-example{name="floating-ui-basic-example"}
::

## Usage

**Floating UI** is a low-level primitive for building custom popover-style surfaces such as rich pickers, menus, inspectors, or inline tools, with automatic positioning relative to a trigger element. Use it when higher-level components such as [**Action Menu**](/components/action-menu) do not fit the custom floating interaction you need.

```ts
import { MtFloatingUi } from "@shopware-ag/meteor-component-library";
```

## Examples

### Multiple anchors

Use `detached` mode together with `anchorElement` to share one floating surface across multiple triggers. The floating panel repositions itself to each anchor as the user hovers, and a short close delay keeps it reachable when the cursor travels from trigger to panel.

::component-example{name="floating-ui-multiple-anchors-example"}
::

## API reference

:component-api

## Best practices

::do-dont{vertical}
#do

- Manage the open state outside the component and update it through `isOpened` and the `close` event.
- Provide a clear trigger element so users understand what opens the floating surface.
- Style the slotted content as a complete surface, including background, border, spacing, and shadow.
- Use `matchReferenceWidth` when the floating surface should align to the trigger width.

#dont

- Do not use **Floating UI** when a higher-level component such as [**Action Menu**](/components/action-menu) already fits the use case.
- Do not rely on it to provide a finished surface design. It only handles positioning and behavior.
- Do not forget to handle keyboard and focus behavior for custom interactive content.

::

## Behavior

- **Floating UI** teleports its content to `body`, so the floating surface can escape clipping and stacking issues in the local layout.
- It uses Floating UI middleware to offset, flip, and measure the floating surface automatically.
- `showArrow` adds an arrow element, but the slotted content still needs to provide the actual surface styling.
- The default slot receives `referenceElementWidth` and `referenceElementHeight`, which help when the floating content needs to size itself relative to the trigger.
- `matchReferenceWidth` sets the floating container width to the trigger width automatically.
- The default slot also receives `availableWidth` and `availableHeight`, the space in pixels left for the floating content before it overflows the viewport, minus a 16 pixel margin when `constrainToViewport` is enabled. The same values are set as `--mt-floating-ui-available-width` and `--mt-floating-ui-available-height` on the floating container. Both are undefined before the first measurement.
- `constrainToViewport` defaults to `false`. When enabled, the floating content flips and shifts to stay within the viewport, even when its trigger is inside a short scrollable page column. It also works with an external `anchorElement`.
- `mt-floating-ui` does not size or scroll the slotted content. To keep oversized content within the viewport, give your surface `max-height: var(--mt-floating-ui-available-height)` and `overflow-y: auto`.

## Accessibility

- Make sure the trigger clearly communicates what it opens.
- If the floating content contains interactive controls, manage focus and keyboard behavior intentionally.
- Provide visible structure and labels inside the floating surface so the custom content stays understandable once opened.
- If you make the floating surface scrollable, keyboard users reach clipped content by moving focus to the controls inside it. If the scroll container has no focusable children, give it `tabindex="0"` and an accessible name so it can be scrolled with the keyboard.

## Related components

- [**Popover**](/components/popover): when the standard popover styling and interaction model already fit.
- [**Action Menu**](/components/action-menu): when you need a standard menu of actions or options.
