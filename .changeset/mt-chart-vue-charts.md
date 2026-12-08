---
"@shopware-ag/meteor-component-library": major
---

`mt-chart` no longer renders ApexCharts. It is now a wrapper that gives the charts of [vue-charts](https://vue-charts.com) (`vccs`) the Meteor look: colors, series palette, fonts, tooltip and legend, in light and dark mode. You build the chart from the vue-charts parts inside it, so every chart kind of vue-charts works.

```vue
<mt-chart>
  <BarChart :data="rows" :height="300">
    <XAxis data-key="month" />
    <Tooltip />
    <Bar data-key="revenue" name="Revenue" />
  </BarChart>
</mt-chart>
```

**Breaking changes**

- **The props `type`, `series`, `options`, `width` and `height` are removed.** The data and all options go to the vue-charts parts. The migration guide in the docs maps the old props to the new parts.
- **The `ChartOptions` type is removed.**
- **`apexcharts` is removed from the dependencies.** ApexCharts changed its license (#1183). Apps that import it themselves must add it.
- **Charts need `vccs` and `motion-v`.** `vccs` is an optional peer dependency, so only projects that show charts install it: `npm install vccs motion-v`.

**New**

- The series colors come from a palette of eight colors. Change them with `--mt-chart-series-1` to `--mt-chart-series-8`.
- `mt-chart` warns in the console when its content is not a vue-charts chart.
