---
"@shopware-ag/meteor-component-library": patch
---

Fix `mt-floating-ui` content staying misplaced when it opens while an ancestor is still transitioning a transform, for example inside an `mt-modal` that is scaling in. The position is now updated when that transition ends.
