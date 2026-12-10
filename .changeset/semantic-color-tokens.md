---
"@shopware-ag/meteor-tokens": minor
---

Map the semantic color tokens to the new palettes. Their names stay, their values change in light and dark mode. Colored text now reaches a contrast of 4.5:1 on the neutral surfaces and on its own status background, and white reaches it on every solid fill. Brand text in light mode is the exception: it reaches 4.5:1 on white, and at least 3.9:1 on tinted backgrounds. The attention colors move from yellow to orange.

Every status group (brand, critical, attention, positive, accent) now has the same tokens: text and icon with `default`, `hover`, `pressed` and `disabled` (text also `inverse`), border with `default` and `disabled`, background with `default`, and for attention, positive and accent new `--color-interaction-*` tokens next to primary and critical. `--color-text-attention-default`, `--color-text-positive-default` and `--color-icon-critical-hover` are no longer deprecated.
