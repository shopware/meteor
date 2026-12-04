---
"@shopware-ag/meteor-component-library": patch
---

Center `mt-modal` with auto margins instead of `translate`. Its position and size stay the same, but the modal is no longer the containing block of `position: fixed` descendants, so floating content that is teleported into it, for example `mt-floating-ui` with `teleportTarget=".mt-modal"`, is no longer cut off at the edges of the modal. Other `position: fixed` elements inside a modal are now positioned relative to the viewport instead of the modal as well. The fullscreen mode of an `mt-text-editor` inside a modal, for example, now covers the viewport instead of only the modal.
