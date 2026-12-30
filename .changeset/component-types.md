---
"@shopware-ag/meteor-component-library": minor
---

Components imported from the package root now have types. Until now most of them were `any`, so TypeScript reported no wrong props and editors offered no suggestions. Import paths and names stay the same.

**A type check can report errors in your app that were hidden before.** Two common ones:

- Columns of `mt-data-table`: describe the list with the new type `ColumnDefinition`, such as `const columns: ColumnDefinition[] = [...]`.
- A prop that a component doesn't have, or a missing required prop, such as `title` instead of `headline` on `mt-empty-state`.

Types that were wrong are corrected:

- `error` accepts `null` on every field, and its `code` can be a text or be left out.
- Other props that are `null` by default accept `null` too, such as `label`, `helpText` and `name` of `mt-text-field` or `min`, `max` and `modelValue` of `mt-number-field`.
- `modelValue` of `mt-text-field` and `mt-unit-field` accepts `null`.
- `update:modelValue` of `mt-email-field`, `mt-password-field`, `mt-textarea` and `mt-url-field`, and `change` of `mt-password-field` and `mt-textarea`, pass a `string`, not `string | undefined`.
- Rows of `mt-data-table` can be described with an interface.
- `mt-slider` doesn't require `hasFocus`, `mt-unit-field` doesn't require `defaultUnit`, and `mt-modal-trigger` accepts the name of an element in `as`.

Fixed along the way:

- `mt-text-field` with the value `null` counted 4 characters and copied the word "null".
- `mt-unit-field` turned an empty value into `0` when the unit was changed.
- `mt-textarea` didn't show an error that only has a `code`.
