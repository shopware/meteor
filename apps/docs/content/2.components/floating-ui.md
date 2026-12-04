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

- **Floating UI** teleports its content to `body` by default, so the floating surface can escape clipping and stacking issues in the local layout. Set `teleportTarget` to a CSS selector or DOM element when the content must stay inside a container such as a modal focus boundary. A selector is resolved once, right after the render in which the component is mounted, not when the content opens. The target can therefore be rendered in that same pass, for example the `.mt-modal` the component is placed in, but it must not appear later.
- The floating surface uses `position: fixed`. A teleport target, or one of its ancestors, that has a transform, filter, or similar property becomes the containing block of the surface and clips it if it also hides its overflow. An open [**Modal**](/components/modal) does not clip content that is teleported into it.
- It uses Floating UI middleware to offset, flip, and measure the floating surface automatically.
- `showArrow` adds an arrow element, but the slotted content still needs to provide the actual surface styling.
- The default slot receives `referenceElementWidth` and `referenceElementHeight`, which help when the floating content needs to size itself relative to the trigger.
- `matchReferenceWidth` sets the floating container width to the trigger width automatically.
- `constrainToViewport` defaults to `false`. When enabled, the floating content stays within the viewport, even when its trigger is inside a short scrollable page column. Oversized content scrolls, and the content hides when its trigger is fully clipped. It also works with an external `anchorElement`. If the content is teleported into a container that clips it, the content is kept within the part of the viewport that this container leaves visible.
- With `constrainToViewport`, the root element of the default slot is the scroll container: it gets `overflow: auto` and is limited to the available space, so the slot needs a single root element. The box shadow and outline of that element stay visible. As in any scroll container, focus rings of items that sit flush with its edge are cut off; give the surface padding or the items a negative `outline-offset`. An `overflow` that you set on the root element yourself takes precedence, for example `overflow: hidden` on a surface that scrolls in an inner area instead. The element is still limited to the available space, so without such an inner scroll area, content that does not fit is cut off (`overflow: hidden`) or spills out of the viewport (`overflow: visible`).
- `viewportPadding` sets the minimum distance from the viewport edges for constrained content, and from the edges of a teleport target that clips it. It defaults to `16` pixels.
- The position is updated once an ancestor of the trigger or the content has finished transitioning a transform, for example a [**Modal**](/components/modal) that scales in while the floating surface opens.

## Accessibility

- Make sure the trigger clearly communicates what it opens.
- If the floating content contains interactive controls, manage focus and keyboard behavior intentionally.
- Provide visible structure and labels inside the floating surface so the custom content stays understandable once opened.

## Related components

- [**Popover**](/components/popover): when the standard popover styling and interaction model already fit.
- [**Action Menu**](/components/action-menu): when you need a standard menu of actions or options.
