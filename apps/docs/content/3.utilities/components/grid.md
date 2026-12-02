---
title: Grid
description: A layout utility that arranges content in rows and columns using CSS grid, with spacing keywords, column and row spans, and responsive values based on container queries.
---

::component-example{name="grid-basic-example" fullWidth}
::

## Usage

**Grid** arranges its children in rows and columns. It follows the CSS grid model: `grid-template-columns` and `grid-template-rows` define the tracks, `gap` sets the space between them, and `mt-grid-item` lets a child span several columns or rows. Use it for form fields that sit side by side, card arrangements and dashboard-style layouts.

Spacing, padding, border and radius props take size keywords (`small-500` to `large-500`, with `base` in the middle) instead of raw values, and every grid and grid item also accepts the box props for padding, background, border, size and accessibility.

When you lay out form fields, enable the `removeDefaultMargin` future flag through the [**Theme Provider**](/utilities/components/theme-provider) so the fields' own margins do not add to the gap. For content that only stacks in one direction use [**Stack**](/utilities/components/stack).

```ts
import {
  MtGrid,
  MtGridItem,
  MtQueryContainer,
} from "@shopware-ag/meteor-component-library";
```

## Examples

### Column spans

Define a 12-column grid with `grid-template-columns="repeat(12, 1fr)"` and let each `mt-grid-item` span part of it with `grid-column="span 6"`. `grid-row` spans rows the same way.

::component-example{name="grid-span-example" fullWidth}
::

### Responsive columns

Props marked as responsive accept a container query: `@container (inline-size > 400px) 1fr 1fr 1fr, 1fr` uses three columns when the container is wider than 400px and one column otherwise. Wrap the grid in `mt-query-container`; the query measures the nearest query container, not the screen.

::component-example{name="grid-responsive-example" fullWidth}
::

### Custom column template

Any CSS `grid-template-columns` value works, for example `1fr auto` to place a button next to a field.

::component-example{name="grid-template-example" fullWidth}
::

### Gap

`gap` takes one keyword for both directions, or two keywords for the inline (column) gap and the block (row) gap, in that order. `row-gap` and `column-gap` override one direction.

::component-example{name="grid-gap-example" fullWidth}
::

### Alignment

`align-items` and `justify-items` align the items inside their cells; `align-content` and `justify-content` align the whole grid inside the element. `place-items` and `place-content` set both directions at once. Fields in a form usually use `align-items="end"` so the inputs line up when labels differ, or `align-items="start"` when a field shows a hint.

::component-example{name="grid-align-example" fullWidth}
::

## Size keywords

| Keyword     | Spacing and padding | Border radius |
| ----------- | ------------------- | ------------- |
| `none`      | 0                   | 0             |
| `small-500` | 2px                 | –             |
| `small-400` | 4px                 | –             |
| `small-300` | 6px                 | –             |
| `small-200` | 8px                 | 2px           |
| `small-100` | 10px                | 4px           |
| `small`     | 12px                | 6px           |
| `base`      | 16px                | 8px           |
| `large`     | 20px                | 12px          |
| `large-100` | 24px                | 16px          |
| `large-200` | 32px                | 20px          |
| `large-300` | 40px                | –             |
| `large-400` | 48px                | –             |
| `large-500` | 64px                | –             |

Colors for `background`, `border` and `border-color` are `subdued`, `base` and `strong`. `background` also accepts `transparent`.

## API reference

### Grid

:component-api

### Grid item

:component-api{name="MtGridItem"}

### Query container

:component-api{name="MtQueryContainer"}

## Best practices

::do-dont{vertical}
#do

- Use a responsive `grid-template-columns` inside `mt-query-container` so layouts reflow on narrow screens.
- Keep the same gap within a grid and across similar layouts.
- Plan for long content in fixed-size cells: let it wrap, or set `overflow="hidden"` deliberately.

#dont

- Do not use a grid when items only stack in one direction; use [**Stack**](/utilities/components/stack).
- Do not add margins to grid items; adjust `gap` on the grid instead.
- Do not use the grid for tabular data; use [**Data Table**](/components/data-table).

::

## Behavior

- Without `grid-template-columns`, the grid has one implicit column and items stack. There is no gap by default.
- A responsive value lists conditions and values separated by commas, and ends with a fallback: `@container (inline-size > 800px) 1fr 1fr 1fr, (inline-size > 400px) 1fr 1fr, 1fr`. The first matching condition wins. `@container <name> (...)` targets an `mt-query-container` with that `container-name`.
- Responsive values are supported by `grid-template-columns`, `grid-template-rows`, `gap`, `row-gap`, `column-gap`, `display` and all padding props.
- Shorthand props take flow-relative values: `padding="small base"` sets block (top and bottom) to `small` and inline (left and right) to `base`. More specific props override shorthands, for example `padding-block-start` over `padding-block` over `padding`.
- `grid-column="span 2"` is a fixed span. If a responsive grid collapses to fewer columns than an item spans, the grid adds implicit columns. Nested grids do not align with the parent grid's tracks.
- `accessibility-role` renders a matching element, for example `unordered-list` renders `<ul>` and `navigation` renders `<nav>`. `display="none"` also removes the element from the accessibility tree.

## Related components

- [**Stack**](/utilities/components/stack): when items should sit one below the other or in a single row.
- [**Card**](/components/card): the surface that usually contains a form grid.
- [**Theme Provider**](/utilities/components/theme-provider): enables the `removeDefaultMargin` future flag for form layouts.
