---
"@shopware-ag/meteor-component-library": minor
---

Add `constrainToViewport` to `mt-floating-ui`. It is disabled by default; when enabled, floating content stays within the viewport, hides when its reference is fully clipped, and scrolls when space is limited. The root element of the default slot is the scroll container, so its box shadow and outline stay visible; focus rings of items that sit flush with its edge need padding on that element or a negative `outline-offset`. Content that is teleported into a container that clips it stays within the area this container leaves visible. Configure edge spacing with `viewportPadding`, which defaults to 16 pixels. Add `teleportTarget` so content can remain inside a modal focus boundary when needed; it defaults to `body`.
