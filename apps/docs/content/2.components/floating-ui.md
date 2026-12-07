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
- The content hides while its trigger is fully clipped, for example scrolled out of its scroll container.
- `showArrow` adds an arrow element, but the slotted content still needs to provide the actual surface styling.
- The default slot receives `referenceElementWidth` and `referenceElementHeight`, which help when the floating content needs to size itself relative to the trigger.
- `matchReferenceWidth` sets the floating container width to the trigger width automatically.
- `constrainToViewport` defaults to `false`. When enabled, the floating content stays within the viewport, even when its trigger is inside a short scrollable page column. Oversized content scrolls. It also works with an external `anchorElement`.
- With `constrainToViewport`, the root element of the default slot is the scroll container: it gets `overflow: auto` and is limited to the available space, so the slot needs a single root element. The box shadow and outline of that element stay visible. As in any scroll container, focus rings of items that sit flush with its edge are cut off; give the surface padding or the items a negative `outline-offset`. An `overflow` that you set on the root element yourself takes precedence, for example `overflow: hidden` on a surface that scrolls in an inner area instead. The element is still limited to the available space, so without such an inner scroll area, content that does not fit is cut off (`overflow: hidden`) or spills out of the viewport (`overflow: visible`).
- `viewportPadding` sets the minimum distance from the viewport edges for constrained content. It defaults to `16` pixels.

## Accessibility

- Make sure the trigger clearly communicates what it opens.
- If the floating content contains interactive controls, manage focus and keyboard behavior intentionally.
- Provide visible structure and labels inside the floating surface so the custom content stays understandable once opened.
- With `constrainToViewport`, the root element of the default slot scrolls. Keyboard users reach clipped content by moving focus to the controls inside it. If the root element has no focusable children, give it `tabindex="0"` and an accessible name so it can be scrolled with the keyboard.

## Related components

- [**Popover**](/components/popover): when the standard popover styling and interaction model already fit.
- [**Action Menu**](/components/action-menu): when you need a standard menu of actions or options.
