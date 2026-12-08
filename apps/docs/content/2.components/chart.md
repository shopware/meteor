---
title: Chart
description: A wrapper that gives vue-charts charts the Meteor look.
---

::component-example{name="chart-basic-example" fullWidth}
::

## Usage

**Chart** gives the charts of [vue-charts](https://vue-charts.com) the Meteor look: colors, series palette, fonts, tooltip and legend, in light and dark mode. It draws nothing itself. You build the chart from the vue-charts parts inside it, so every chart kind of vue-charts works, and its documentation applies as it is.

vue-charts is optional, so install it in projects that show charts:

```sh
npm install vccs motion-v
```

```ts
import { MtChart } from "@shopware-ag/meteor-component-library";
import { Bar, BarChart, CartesianGrid, Tooltip, XAxis, YAxis } from "vccs";
```

## Examples

The examples show the compositions we recommend. Each one is a vue-charts chart, and the [vue-charts documentation](https://vue-charts.com/charts/chart-containers) lists all parts and their props.

### Line

One `Line` per series. A `Legend` names the series, and a click on an entry hides or shows its series. A dashed line sets a comparison period apart without relying on color.

::component-example{name="chart-line-example" fullWidth}
::

### Bar

Bars compare values across categories. Give each series its own `Bar`.

::component-example{name="chart-bar-example" fullWidth}
::

### Stacked bar

Bars with the same `stack-id` stack, which shows a total and its parts at once. Round only the top segment.

::component-example{name="chart-stacked-bar-example" fullWidth}
::

### Horizontal bar

Use horizontal bars for rankings and for long category names. Set `layout="vertical"` on the chart, and swap the axes: the value axis is the `XAxis`, the categories go on the `YAxis`.

::component-example{name="chart-horizontal-bar-example" fullWidth}
::

### Bar and line

`ComposedChart` shows different marks on the same axes, for example a target line over bars.

::component-example{name="chart-composed-example" fullWidth}
::

### Donut

A `Pie` with an `inner-radius` is a donut. A `Label` in its center shows the total.

::component-example{name="chart-donut-example" fullWidth}
::

### Sparkline in a card

`Sparkline` is a small trend line without axes, for example under a number in a [**Card**](/components/card).

::component-example{name="chart-kpi-card-example"}
::

### Status history

`Tracker` shows one bar per period, for example one per day. Its states use the status colors of Meteor.

::component-example{name="chart-tracker-example" fullWidth}
::

### Funnel

`FunnelChart` shows how many users reach each step of a process, for example the checkout.

::component-example{name="chart-funnel-example" fullWidth}
::

### Heatmap

`Heatmap` shows a value for every pair of two categories as the strength of a color, for example the orders by weekday and hour.

::component-example{name="chart-heatmap-example" fullWidth}
::

### Series colors

Series without a color of their own take the eight colors of the series palette in order. Set `--mt-chart-series-1` to `--mt-chart-series-8` on **Chart** to change them for one chart, or in your stylesheet on an element around your charts to change them for all of them. To color a single series, set `fill` or `stroke` on its part.

::component-example{name="chart-series-colors-example" fullWidth}
::

## API reference

:component-api

## Best practices

::do-dont{vertical}
#do

- Give every chart a `height` or an `aspect`.
- Give every series a short `name`, so the legend and the tooltip stay easy to scan.
- Format the values on the axes and in the tooltip the way the rest of the page shows them, for example as a currency.
- Add a `Legend` as soon as a chart has more than one series.
- Leave the colors to the series palette, so that all charts of an app look alike.
- Pair the chart with a summary or a table when the data drives a decision.

#dont

- Do not use the status colors for series that carry no status.
- Do not put two value scales into one chart. Use two charts instead.
- Do not show more than eight series in one chart. Group the smallest ones as "Other".
- Do not use a pie or a donut for more than a few slices, or when the exact values matter. Use bars instead.

::

## Behavior

- **Chart** only themes what is inside it. Charts outside of it keep the default look of vue-charts, and nothing is added to the global styles.
- It sets the variables that vue-charts reads its colors from: grid, axes, tick labels, hover cursor, focus ring, tooltip, the inactive legend entries and the status colors. They point at the Meteor tokens, so they follow the theme. To change one for a single chart, set the `--v-charts-*` variable in the `style` of **Chart** or of the chart inside it.
- The tick labels and the legend use the Meteor font at 12px.
- A chart without `height` and `aspect` takes a 16:9 box.
- A tooltip that is moved out of the chart with its `to` prop leaves **Chart** and loses the theme.
- **Chart** warns in the console when its content is not a vue-charts chart.
- vue-charts renders SVG. It stays smooth up to a few hundred bars or a few thousand points. Reduce larger data sets before you pass them in, as the [performance guide of vue-charts](https://vue-charts.com/guides/performance) describes.

## Accessibility

- Set `title` on the chart to give it an accessible name, and `desc` for a longer description.
- vue-charts makes a chart focusable. The arrow keys move through its values, and a `Tooltip` announces the selected values to screen readers. The [accessibility guide of vue-charts](https://vue-charts.com/guides/accessibility) lists the keys of every chart kind.
- The legend entries are buttons that hide and show their series.
- Do not rely on color alone. Name the series in a legend, and offer the values as text or as a table for critical information.

## Related components

- [**Data Table**](/components/data-table): when users need the exact values, or to sort and filter them.
- [**Progress Bar**](/components/progress-bar): for the progress of a single task.
