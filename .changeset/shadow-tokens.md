---
"@shopware-ag/meteor-tokens": minor
---

Add shadow tokens. Six sizes, `--shadow-xs`, `--shadow-s`, `--shadow-m`, `--shadow-l`, `--shadow-xl` and `--shadow-2xl`, hold a complete `box-shadow` value each. Every size keeps the layers of the one below it and adds one that reaches twice as far: `xs` and `s` are tight contact shadows, from `m` on the layers are softer and lift an element off the page. In dark mode every layer is four times as strong.

Five roles point at a size, the way `--border-radius-card` points at a radius: `--shadow-card` (m), `--shadow-popover` (l) and `--shadow-modal` (2xl) for elements, `--shadow-card-hover` (l) for a clickable card that is hovered or focused, and `--shadow-dragged` (xl) for an element while it is dragged.

`--shadow-ring` draws a thin edge in place of a border. Put it in front of a shadow: `box-shadow: var(--shadow-ring), var(--shadow-card)`. In light mode it is a translucent hairline of half a pixel, so it works on every background. In dark mode and in the contrast mode it is one pixel in the color of `--color-border-secondary-default`, because shadows are hardly visible there.

The tokens are part of `tokens.css`, of the theme files under `administration` and, for the ring, of the contrast mode. In the token files they use the `shadow` type of the Design Tokens format. They are not written to Figma, which holds shadows as effect styles.

The Tailwind theme has a class for every size and role, such as `shadow-m` and `shadow-card`. `shadow-xs`, `shadow-xl` and `shadow-2xl` now give Meteor's shadows, not Tailwind's. The ring is a plain variable in that file: `shadow-[var(--shadow-ring),var(--shadow-card)]`.
