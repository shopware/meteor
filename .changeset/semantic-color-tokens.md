---
"@shopware-ag/meteor-tokens": minor
---

Map the semantic color tokens to the new palettes. The names stay, the values change in both themes. Attention moves from yellow to orange.

- Every status group (brand, critical, attention, positive, accent) has the same text, icon, border, background and interaction tokens with the same states. `--color-text-attention-default`, `--color-text-positive-default` and `--color-icon-critical-hover` are no longer deprecated.
- The neutral icons and the secondary text get `hover` and `pressed`.
- Light theme: colored text reaches 4.5:1 on the neutral fills and on its own status background. Brand text reaches at least 3.9:1 on tinted backgrounds.
- Dark theme: colored text reaches 4.5:1 on the surfaces and at least 3.6:1 on the lighter fills.
- The backdrop is lighter in the light theme (40% instead of 60%), and the shadow color is stronger in the dark theme (40% instead of 10%).
- The deprecated `--color-elevation-surface-overlay` and `--color-border-critical-dark` hold the value of their replacements.
