---
"@shopware-ag/meteor-component-library": patch
---

Fix `mt-modal-action`, `mt-modal-trigger` and `mt-modal-close` dropping named slots. Only the default slot reached the component passed with `as`, so an `iconFront` or `iconBack` slot for an `mt-button` was not rendered.
