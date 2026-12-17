---
"@shopware-ag/meteor-component-library": patch
---

`mt-tooltip` now closes when you press Escape, Enter or Space on the focused trigger while the pointer rests on the tooltip. Before, the tooltip stayed open and the Escape press was still marked as handled.
