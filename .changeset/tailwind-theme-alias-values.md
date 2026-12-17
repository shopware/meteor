---
"@shopware-ag/meteor-tokens": patch
---

Fix the light value of tokens that point at another semantic token in the Tailwind theme. `--color-elevation-surface-floating`, `--color-background-primary-disabled`, `--color-background-critical-dark`, `--color-icon-inverse-default` and `--color-border-brand-selected` had the value of the dark theme in both themes.
