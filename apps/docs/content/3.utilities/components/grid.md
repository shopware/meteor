---
title: Grid
description: A layout utility that places form fields and other content side by side in columns, with token-based gaps, and stacks into a single column when space runs out.
---

::component-example{name="grid-basic-example" fullWidth}
::

## Usage

**Grid** places its children side by side in columns and takes care of the spacing between them. Use it inside a [**Card**](/components/card) whenever two or more form fields should sit next to each other. Without any props it shows two equal columns with the standard form gap, and stacks into a single column when it is narrower than 480px.

Form fields have no outer margin, so the grid's `gap` is the only space between them. For content that only stacks in one direction use [**Stack**](/utilities/components/stack).

```ts
import { MtGrid, MtGridItem } from "@shopware-ag/meteor-component-library";
```

## Examples

### Columns

`grid-template-columns` takes any CSS column template. `"1fr 1fr 1fr"` creates three equal columns, `"2fr 1fr"` makes the first column twice as wide.

::component-example{name="grid-columns-example" fullWidth}
::

### Spanning columns

Wrap an item in `mt-grid-item` to let it span several columns. `span="full"` always covers the whole row.

::component-example{name="grid-span-example" fullWidth}
::

### Keeping columns side by side

Some layouts must not stack, such as a field with a button next to it. Use `stack-below="none"` for those.

::component-example{name="grid-template-example" fullWidth}
::

### Gap

`gap` sets the space between rows and columns. `row-gap` and `column-gap` override it for one direction.

| Size   | Space |
| ------ | ----- |
| `none` | 0     |
| `xs`   | 8px   |
| `s`    | 16px  |
| `m`    | 24px  |
| `l`    | 32px  |

::component-example{name="grid-gap-example" fullWidth}
::

### Alignment

By default items align to the bottom of their row so the inputs line up when labels or heights differ. Use `align="start"` to line up the labels instead, for example when a field shows a hint.

::component-example{name="grid-align-example" fullWidth}
::

## API reference

### Grid

:component-api

### Grid item

:component-api{name="MtGridItem"}

## Best practices

::do-dont{vertical}
#do

- Use the grid for fields that belong to the same group, such as first and last name or price and tax rate.
- Keep the default gap so forms across the application share the same rhythm.
- Keep the default stacking so forms work in narrow spaces.

#dont

- Do not place a grid directly inside another grid to create unequal columns; use a column template or `mt-grid-item` instead.
- Do not add margins to the grid items; adjust `gap` on the grid instead.
- Do not use the grid for tabular data; use [**Data Table**](/components/data-table).

::

## Behavior

- Items fill the grid row by row in source order.
- The grid measures its own width, not the screen. Below `stack-below` (480px by default) it shows a single column and every item, including spanned ones, takes the whole row.
- Because the grid measures itself, it needs a width from its surroundings. In places that size to their content, such as a horizontal stack or a popover without a width, give the grid a width or use `stack-below="none"`.
- `align` applies to all items. The default `end` lines up the inputs of fields whose labels, hints or heights differ. A field with an error message grows downwards, so its row gets taller.

## Related components

- [**Stack**](/utilities/components/stack): when items should sit one below the other instead of side by side.
- [**Card**](/components/card): the surface that usually contains a form grid.
