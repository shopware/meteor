import { expect } from "@storybook/test";
import { waitUntil } from "@/_internal/test-helper";

import meta, {
  type MtChartMeta,
  type MtChartStory,
  Bar,
  BarList,
  CalendarHeatmap,
  Composed,
  Default,
  Donut,
  Funnel,
  Heatmap,
  HorizontalBar,
  Line,
  OpenTooltip,
  Pie,
  Radar,
  RadialBar,
  Sankey,
  Scatter,
  Sparkline,
  StackedBar,
  Sunburst,
  Tracker,
  Treemap,
} from "./mt-chart.stories";

export default {
  ...meta,
  title: "Components/Chart/Interaction tests",
  tags: ["!autodocs"],
} as MtChartMeta;

function visualTest(source: MtChartStory, theme: "light" | "dark" = "light"): MtChartStory {
  return {
    ...source,
    parameters: { animated: false },
    globals: { theme },
    play: async ({ canvasElement }) => {
      await waitUntil(() => canvasElement.querySelector('.mt-chart [data-slot="chart"]'));

      expect(canvasElement.querySelector('.mt-chart [data-slot="chart"]')).not.toBeNull();
    },
  };
}

export const VisualTestArea = visualTest(Default);
export const VisualTestAreaDark = visualTest(Default, "dark");

export const VisualTestLine = visualTest(Line);
export const VisualTestLineDark = visualTest(Line, "dark");

export const VisualTestBar = visualTest(Bar);
export const VisualTestBarDark = visualTest(Bar, "dark");

export const VisualTestStackedBar = visualTest(StackedBar);
export const VisualTestStackedBarDark = visualTest(StackedBar, "dark");

export const VisualTestHorizontalBar = visualTest(HorizontalBar);
export const VisualTestHorizontalBarDark = visualTest(HorizontalBar, "dark");

export const VisualTestComposed = visualTest(Composed);
export const VisualTestComposedDark = visualTest(Composed, "dark");

export const VisualTestDonut = visualTest(Donut);
export const VisualTestDonutDark = visualTest(Donut, "dark");

export const VisualTestPie = visualTest(Pie);
export const VisualTestPieDark = visualTest(Pie, "dark");

export const VisualTestRadar = visualTest(Radar);
export const VisualTestRadarDark = visualTest(Radar, "dark");

export const VisualTestRadialBar = visualTest(RadialBar);
export const VisualTestRadialBarDark = visualTest(RadialBar, "dark");

export const VisualTestScatter = visualTest(Scatter);
export const VisualTestScatterDark = visualTest(Scatter, "dark");

export const VisualTestFunnel = visualTest(Funnel);
export const VisualTestFunnelDark = visualTest(Funnel, "dark");

export const VisualTestTreemap = visualTest(Treemap);
export const VisualTestTreemapDark = visualTest(Treemap, "dark");

export const VisualTestSunburst = visualTest(Sunburst);
export const VisualTestSunburstDark = visualTest(Sunburst, "dark");

export const VisualTestSankey = visualTest(Sankey);
export const VisualTestSankeyDark = visualTest(Sankey, "dark");

export const VisualTestSparkline = visualTest(Sparkline);
export const VisualTestSparklineDark = visualTest(Sparkline, "dark");

export const VisualTestBarList = visualTest(BarList);
export const VisualTestBarListDark = visualTest(BarList, "dark");

export const VisualTestTracker = visualTest(Tracker);
export const VisualTestTrackerDark = visualTest(Tracker, "dark");

export const VisualTestHeatmap = visualTest(Heatmap);
export const VisualTestHeatmapDark = visualTest(Heatmap, "dark");

export const VisualTestCalendarHeatmap = visualTest(CalendarHeatmap);
export const VisualTestCalendarHeatmapDark = visualTest(CalendarHeatmap, "dark");

export const VisualTestOpenTooltip = visualTest(OpenTooltip);
export const VisualTestOpenTooltipDark = visualTest(OpenTooltip, "dark");
