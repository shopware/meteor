---
"@shopware-ag/meteor-tokens": minor
---

Add shadow tokens, each a complete `box-shadow` value. See [Elevation](https://meteor.shopware.com/documentation/design/elevation#shadows).

- Sizes: `--shadow-xs` to `--shadow-2xl`.
- Roles: `--shadow-card`, `--shadow-card-hover`, `--shadow-popover`, `--shadow-modal` and `--shadow-dragged`.
- `--shadow-ring`, a thin edge in place of a border: `box-shadow: var(--shadow-ring), var(--shadow-card)`.

The Tailwind theme has a class for every size and role, such as `shadow-card`. `shadow-xs`, `shadow-xl` and `shadow-2xl` now give Meteor's shadows, not Tailwind's.
