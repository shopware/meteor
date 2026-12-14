---
"@shopware-ag/meteor-tokens": minor
---

Map the semantic color tokens to the new palettes. Their names stay, their values change in light and dark mode. In light mode, colored text now reaches a contrast of 4.5:1 on the neutral fills and on its own status background, and white reaches it on every solid fill in both modes. Brand text in light mode is the exception: it reaches 4.5:1 on white, and at least 3.9:1 on tinted backgrounds. In dark mode, colored text reaches 4.5:1 on the surfaces and on `--color-background-primary-default`; on the lighter neutral fills and on its own status background it stays above 3.6:1. The attention colors move from yellow to orange.

Every status group (brand, critical, attention, positive, accent) now has the same tokens: text and icon with `default`, `hover`, `pressed`, `disabled` and `inverse`, border with `default` and `disabled`, background with `default`, `hover` and `pressed`, and for attention, positive and accent new `--color-interaction-*` tokens next to primary and critical. On a hovered or pressed status background, use the text and icon token of the same state. `--color-text-attention-default`, `--color-text-positive-default` and `--color-icon-critical-hover` are no longer deprecated.

The neutral icons and the secondary text get `hover` and `pressed` as well.

The backdrop and the shadow are based on neutral 1900. The backdrop (`--color-elevation-backdrop-default`) is lighter in light mode, 40% instead of 60%, and the shadow (`--color-elevation-shadow-default`) is stronger in dark mode, 40% instead of 10%, so it stays visible on dark surfaces.

The deprecated `--color-elevation-surface-overlay` and `--color-border-critical-dark` now hold the value of their replacements, `--color-elevation-surface-raised` and `--color-border-critical-default`.
