---
"@shopware-ag/meteor-component-library": major
---

Remove the deprecated parts of `mt-datepicker`:

- `required` only marks the input as required. The picker no longer shows the error "This field is required" for an empty value: show your own message with `error`, as with other fields.
- Every picker gets an input id of its own, so the label of each picker points at its own input. All pickers used to share the id `field-id`. Select the input by its role or label instead of `#field-id`.
- The root element no longer has the class `wrapper`. Use `mt-datepicker__wrapper`.
- The time zone hint no longer has the class `field-hint`. Use `mt-datepicker__hint`.
