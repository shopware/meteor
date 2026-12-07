---
"@shopware-ag/meteor-component-library": minor
---

Add `constrainToViewport` to `mt-floating-ui`. It is disabled by default; when enabled, floating content stays within the viewport, hides when its reference is fully clipped, and scrolls when space is limited. The root element of the default slot is the scroll container, so its box shadow and outline stay visible; focus rings of items that sit flush with its edge need padding on that element or a negative `outline-offset`. Configure edge spacing with `viewportPadding`, which defaults to 16 pixels.
