---
"@shopware-ag/meteor-component-library": patch
---

Fix the event type declarations of `mt-textarea`. The `focus`, `blur`, `inheritance-remove` and `inheritance-restore` events were typed as `void` instead of an empty argument list, which made newer Vue editor tooling report a false error on `$emit('focus')`.
