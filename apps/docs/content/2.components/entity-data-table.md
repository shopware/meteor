---
title: Entity Data Table
description: A repository-backed Data Table that owns loading and table state for Admin SDK entity data.
---

::warning
**Experimental:** This component is in a testing phase, and its API and behavior are not stable yet. Props, events, slots, visual behavior, or accessibility details may change without notice, and the component may be removed at any time. It builds on [**Data Table**](/components/data-table).
::

::component-example{name="entity-data-table-default-example" fullWidth}
::

## Usage

**Entity Data Table** is a repository-backed [**Data Table**](/components/data-table) for rows that come from an Admin SDK entity repository. Use it when you want searching, sorting, pagination, and filtering to refetch automatically, plus built-in row selection and bulk-action wiring. Define `availableFilters` only for the filters users actually need, and handle `open-details`, `bulk-delete`, and `bulk-edit` in the parent component.

```ts
import { MtEntityDataTable } from "@shopware-ag/meteor-component-library";
```

In a TypeScript app, `entity` only accepts entities whose types are known. The Admin SDK docs explain how to [add the entity types](https://developer.shopware.com/resources/admin-extension-sdk/develop/entity-types.html).

## API reference

:component-api

## Best practices

::do-dont{vertical}
#do

- Let the wrapper own repository-backed table state.
- Define `availableFilters` only for filters users actually need.
- Handle `open-details`, `bulk-delete`, and `bulk-edit` in the parent component.

#dont

- Do not use it when the parent must fully own fetching and table state.
- Do not duplicate repository search, sort, pagination, or filter handling in the parent component.
- Do not use it for local-only datasets where plain [**Data Table**](/components/data-table) is enough.

::

## Behavior

- Data is fetched on mount.
- The table refetches when page, limit, sort, search, or filters change.
- `availableFilters` generates the filter UI for repository-backed filters.
- Bulk actions emit the currently selected row ids.

## Accessibility

- Give the table a meaningful `title` or surrounding heading.
- Keep column labels and filter labels clear and specific.

## Related components

- [**Data Table**](/components/data-table): when the parent component should own fetching and state management.
