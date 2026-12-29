---
title: Entity Select
description: A repository-backed select that loads its options from an Admin SDK entity repository.
---

::component-example{name="entity-select-basic-example" fullWidth}
::

## Usage

**Entity Select** is a repository-backed select that loads its options from an Admin SDK entity repository. Use it when options should come from a repository and you want built-in search and pagination for the results, or when an existing `modelValue` should be hydrated to a visible selected label.

```ts
import { MtEntitySelect } from "@shopware-ag/meteor-component-library";
```

In a TypeScript app, `entity` only accepts entities whose types are known. The Admin SDK docs explain how to [add the entity types](https://developer.shopware.com/resources/admin-extension-sdk/develop/entity-types.html).

## Examples

### With initial value

::component-example{name="entity-select-with-initial-value-example" fullWidth}
::

### Multi-selection

::component-example{name="entity-select-multi-selection-example" fullWidth}
::

### Disabled

::component-example{name="entity-select-disabled-example" fullWidth}
::

## API reference

:component-api

**Entity Select** wraps [**Select**](/components/select) and forwards all additional attributes and slots to it. Beyond the props listed above, the rest of the `MtSelect` API is available — for example `label`, `placeholder`, `error`, `hint`, and `small`, as well as slots such as `result-item`. The exceptions are `options`, `isLoading`, and `searchFunction`, which **Entity Select** manages itself through the repository.

## Best practices

::do-dont{vertical}
#do

- Pass `entity` for the default repository lookup.
- Use `repository` only when you need custom fetching behavior.
- Keep `labelProperty` and `valueProperty` aligned with the entity shape you want to show and store.

#dont

- Do not use it when options are already available locally.
- Do not duplicate search or pagination in the parent component.
- Do not assume `modelValue` stores the whole entity by default.

::

## Behavior

- The first page loads on mount.
- Search is handled through repository term lookups.
- `modelValue` stores the selected `valueProperty`, which defaults to `id`.

## Accessibility

- Use a clear visible field label so users understand what entity they are selecting.
- Keep result labels distinct so search results stay easy to understand.

## Related components

- [**Select**](/components/select): when options come from local or externally managed lists.
