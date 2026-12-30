---
"@shopware-ag/meteor-component-library": patch
---

Fix `mt-tabs` showing the "More" button although all tabs fit. The tab widths were only measured once on mount, so after the items or their labels changed, tabs were moved into the more menu based on outdated widths. The widths are now measured again whenever the items change. They are also measured again when a web font finishes loading, because the labels get a different width once the font replaces the fallback font.
