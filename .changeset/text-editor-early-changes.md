---
"@shopware-ag/meteor-component-library": patch
---

Fix `mt-text-editor` losing a change that is made right after the editor appears. The change is now emitted as soon as the editor has checked its content.
