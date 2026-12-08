import { useId } from "vue";
import type { Meta, StoryObj } from "@storybook/vue3";
import * as vccs from "vccs";
import MtChart from "./mt-chart.vue";

const meta = {
  title: "Components/Chart",
  component: MtChart,
} satisfies Meta<typeof MtChart>;

export default meta;

export type MtChartMeta = typeof meta;
export type MtChartStory = StoryObj<MtChartMeta>;

type PartName = keyof typeof vccs;

/**
 * A story with the given vue-charts parts inside `mt-chart`. The interaction tests turn the
 * animation off with the `animated` parameter, so their screenshots show the final state.
 */
function story(
  parts: PartName[],
  template: string,
  setup: () => Record<string, unknown> = () => ({}),
): MtChartStory {
  return {
    render: (_args, { parameters }) => ({
      components: {
        MtChart,
        ...Object.fromEntries(parts.map((name) => [name, vccs[name]])),
      },
      setup: () => ({ ...setup(), animated: parameters.animated !== false }),
      template,
    }),
  };
}

const months = [
  { month: "Jan", revenue: 4200, orders: 310, target: 300 },
  { month: "Feb", revenue: 3800, orders: 280, target: 320 },
  { month: "Mar", revenue: 5100, orders: 390, target: 340 },
  { month: "Apr", revenue: 4700, orders: 350, target: 360 },
  { month: "May", revenue: 5900, orders: 430, target: 380 },
  { month: "Jun", revenue: 6400, orders: 470, target: 400 },
];

const channels = [
  { month: "Jan", online: 2400, retail: 1300, wholesale: 500 },
  { month: "Feb", online: 2100, retail: 1200, wholesale: 500 },
  { month: "Mar", online: 3000, retail: 1500, wholesale: 600 },
  { month: "Apr", online: 2800, retail: 1300, wholesale: 600 },
  { month: "May", online: 3600, retail: 1600, wholesale: 700 },
  { month: "Jun", online: 3900, retail: 1700, wholesale: 800 },
];

const sources = [
  { source: "Organic search", visitors: 420 },
  { source: "Direct", visitors: 280 },
  { source: "Referral", visitors: 190 },
  { source: "Social", visitors: 110 },
];

export const Default = story(
  ["AreaChart", "Area", "CartesianGrid", "XAxis", "YAxis", "Tooltip"],
  `<mt-chart>
    <AreaChart :data="data" :height="300" :is-animation-active="animated">
      <defs>
        <linearGradient :id="gradientId" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="var(--v-charts-series-1)" stop-opacity="0.3" />
          <stop offset="100%" stop-color="var(--v-charts-series-1)" stop-opacity="0" />
        </linearGradient>
      </defs>
      <CartesianGrid :vertical="false" />
      <XAxis data-key="month" :tick-line="false" :axis-line="false" :padding="{ left: 16, right: 16 }" />
      <YAxis :tick-line="false" :axis-line="false" />
      <Tooltip />
      <Area type="monotone" data-key="revenue" name="Revenue" :stroke-width="2" :fill="'url(#' + gradientId + ')'" />
    </AreaChart>
  </mt-chart>`,
  () => ({ data: months, gradientId: useId() }),
);

export const Line = story(
  ["LineChart", "Line", "CartesianGrid", "XAxis", "YAxis", "Tooltip", "Legend"],
  `<mt-chart>
    <LineChart :data="data" :height="300" :is-animation-active="animated">
      <CartesianGrid :vertical="false" />
      <XAxis data-key="month" :tick-line="false" :axis-line="false" :padding="{ left: 16, right: 16 }" />
      <YAxis :tick-line="false" :axis-line="false" />
      <Tooltip />
      <Legend />
      <Line type="monotone" data-key="online" name="Online" :stroke-width="2" :dot="false" />
      <Line type="monotone" data-key="retail" name="Retail" :stroke-width="2" :dot="false" />
      <Line type="monotone" data-key="wholesale" name="Wholesale" :stroke-width="2" :dot="false" />
    </LineChart>
  </mt-chart>`,
  () => ({ data: channels }),
);

export const Bar = story(
  ["BarChart", "Bar", "CartesianGrid", "XAxis", "YAxis", "Tooltip", "Legend"],
  `<mt-chart>
    <BarChart :data="data" :height="300" :is-animation-active="animated">
      <CartesianGrid :vertical="false" />
      <XAxis data-key="month" :tick-line="false" :axis-line="false" />
      <YAxis :tick-line="false" :axis-line="false" />
      <Tooltip />
      <Legend />
      <Bar data-key="online" name="Online" :radius="[4, 4, 0, 0]" :max-bar-size="32" />
      <Bar data-key="retail" name="Retail" :radius="[4, 4, 0, 0]" :max-bar-size="32" />
    </BarChart>
  </mt-chart>`,
  () => ({ data: channels }),
);

export const StackedBar = story(
  ["BarChart", "Bar", "CartesianGrid", "XAxis", "YAxis", "Tooltip", "Legend"],
  `<mt-chart>
    <BarChart :data="data" :height="300" :is-animation-active="animated">
      <CartesianGrid :vertical="false" />
      <XAxis data-key="month" :tick-line="false" :axis-line="false" />
      <YAxis :tick-line="false" :axis-line="false" />
      <Tooltip />
      <Legend />
      <Bar data-key="online" name="Online" stack-id="channels" :max-bar-size="40" />
      <Bar data-key="retail" name="Retail" stack-id="channels" :max-bar-size="40" />
      <Bar data-key="wholesale" name="Wholesale" stack-id="channels" :radius="[4, 4, 0, 0]" :max-bar-size="40" />
    </BarChart>
  </mt-chart>`,
  () => ({ data: channels }),
);

export const HorizontalBar = story(
  ["BarChart", "Bar", "CartesianGrid", "XAxis", "YAxis", "Tooltip"],
  `<mt-chart>
    <BarChart :data="data" layout="vertical" :height="300" :is-animation-active="animated">
      <CartesianGrid :horizontal="false" />
      <XAxis type="number" :tick-line="false" :axis-line="false" />
      <YAxis type="category" data-key="source" :width="110" :tick-line="false" :axis-line="false" />
      <Tooltip />
      <Bar data-key="visitors" name="Visitors" :radius="[0, 4, 4, 0]" :max-bar-size="32" />
    </BarChart>
  </mt-chart>`,
  () => ({ data: sources }),
);

export const Composed = story(
  ["ComposedChart", "Bar", "Line", "CartesianGrid", "XAxis", "YAxis", "Tooltip", "Legend"],
  `<mt-chart>
    <ComposedChart :data="data" :height="300" :is-animation-active="animated">
      <CartesianGrid :vertical="false" />
      <XAxis data-key="month" :tick-line="false" :axis-line="false" />
      <YAxis :tick-line="false" :axis-line="false" />
      <Tooltip />
      <Legend />
      <Bar data-key="orders" name="Orders" :radius="[4, 4, 0, 0]" :max-bar-size="32" />
      <Line type="monotone" data-key="target" name="Target" :stroke-width="2" :dot="false" />
    </ComposedChart>
  </mt-chart>`,
  () => ({ data: months }),
);

export const Donut = story(
  ["PieChart", "Pie", "Label", "Tooltip", "Legend"],
  `<mt-chart>
    <PieChart :height="300" :is-animation-active="animated">
      <Tooltip />
      <Legend />
      <Pie :data="data" data-key="visitors" name-key="source" :inner-radius="70" :outer-radius="100" :padding-angle="2" :corner-radius="4">
        <Label position="center" :value="total" fill="var(--color-text-primary-default)" font-size="24" font-weight="600" />
      </Pie>
    </PieChart>
  </mt-chart>`,
  () => ({
    data: sources,
    total: sources.reduce((sum, row) => sum + row.visitors, 0).toLocaleString("en"),
  }),
);

export const Pie = story(
  ["PieChart", "Pie", "Tooltip", "Legend"],
  `<mt-chart>
    <PieChart :height="300" :is-animation-active="animated">
      <Tooltip />
      <Legend />
      <Pie :data="data" data-key="visitors" name-key="source" :outer-radius="100" />
    </PieChart>
  </mt-chart>`,
  () => ({ data: sources }),
);

export const Radar = story(
  ["RadarChart", "Radar", "PolarGrid", "PolarAngleAxis", "Tooltip", "Legend"],
  `<mt-chart>
    <RadarChart :data="data" :outer-radius="100" :height="320" :is-animation-active="animated">
      <PolarGrid />
      <PolarAngleAxis data-key="dimension" />
      <Tooltip />
      <Legend />
      <Radar data-key="current" name="This year" :fill-opacity="0.3" />
      <Radar data-key="previous" name="Last year" :fill-opacity="0.3" />
    </RadarChart>
  </mt-chart>`,
  () => ({
    data: [
      { dimension: "Ease of use", current: 82, previous: 74 },
      { dimension: "Performance", current: 88, previous: 80 },
      { dimension: "Support", current: 76, previous: 72 },
      { dimension: "Reliability", current: 91, previous: 85 },
      { dimension: "Value", current: 79, previous: 75 },
    ],
  }),
);

export const RadialBar = story(
  ["RadialBarChart", "RadialBar", "PolarAngleAxis", "Label"],
  `<mt-chart>
    <RadialBarChart :data="data" :inner-radius="80" :outer-radius="110" :start-angle="225" :end-angle="-45" :height="260" :is-animation-active="animated">
      <PolarAngleAxis type="number" :domain="[0, 100]" :tick="false" />
      <RadialBar data-key="value" :background="true" :corner-radius="8">
        <Label position="center" value="72%" fill="var(--color-text-primary-default)" font-size="24" font-weight="600" />
      </RadialBar>
    </RadialBarChart>
  </mt-chart>`,
  () => ({ data: [{ name: "Storage used", value: 72 }] }),
);

export const Scatter = story(
  ["ScatterChart", "Scatter", "CartesianGrid", "XAxis", "YAxis", "ZAxis", "Tooltip", "Legend"],
  `<mt-chart>
    <ScatterChart :height="300" :is-animation-active="animated">
      <CartesianGrid />
      <XAxis data-key="price" type="number" name="Price" unit=" €" :tick-line="false" :axis-line="false" />
      <YAxis data-key="sold" type="number" name="Sold" :tick-line="false" :axis-line="false" />
      <ZAxis data-key="reviews" name="Reviews" :range="[60, 400]" />
      <Tooltip />
      <Legend />
      <Scatter name="Clothing" :data="clothing" />
      <Scatter name="Accessories" :data="accessories" />
    </ScatterChart>
  </mt-chart>`,
  () => ({
    clothing: [
      { price: 20, sold: 320, reviews: 48 },
      { price: 35, sold: 260, reviews: 31 },
      { price: 50, sold: 210, reviews: 64 },
      { price: 80, sold: 120, reviews: 22 },
    ],
    accessories: [
      { price: 10, sold: 410, reviews: 75 },
      { price: 25, sold: 180, reviews: 18 },
      { price: 60, sold: 150, reviews: 40 },
      { price: 90, sold: 70, reviews: 12 },
    ],
  }),
);

export const Funnel = story(
  ["FunnelChart", "Funnel", "LabelList", "Tooltip"],
  `<mt-chart>
    <FunnelChart :height="300" :margin="{ right: 160 }" :is-animation-active="animated">
      <Tooltip />
      <Funnel :data="data" data-key="users" name-key="stage" last-shape-type="rectangle">
        <LabelList position="right" data-key="stage" fill="var(--v-charts-text)" />
      </Funnel>
    </FunnelChart>
  </mt-chart>`,
  () => ({
    data: [
      { stage: "Visited", users: 1000 },
      { stage: "Added to cart", users: 680 },
      { stage: "Reached checkout", users: 420 },
      { stage: "Purchased", users: 260 },
    ],
  }),
);

const traffic = [
  {
    name: "Search",
    children: [
      { name: "Google", value: 420 },
      { name: "Bing", value: 90 },
    ],
  },
  {
    name: "Social",
    children: [
      { name: "Instagram", value: 150 },
      { name: "Pinterest", value: 80 },
    ],
  },
  {
    name: "Direct",
    children: [
      { name: "Bookmarks", value: 160 },
      { name: "Newsletter", value: 110 },
    ],
  },
];

export const Treemap = story(
  ["Treemap", "Tooltip"],
  `<mt-chart>
    <Treemap :data="data" :height="320" :is-animation-active="animated">
      <Tooltip />
    </Treemap>
  </mt-chart>`,
  () => ({ data: traffic }),
);

export const Sunburst = story(
  ["SunburstChart", "Tooltip"],
  `<mt-chart>
    <SunburstChart :data="data" :height="320" :inner-radius="40" :is-animation-active="animated">
      <Tooltip />
    </SunburstChart>
  </mt-chart>`,
  () => ({ data: { name: "Traffic", children: traffic } }),
);

export const Sankey = story(
  ["Sankey", "Tooltip"],
  `<mt-chart>
    <Sankey :data="data" :height="320" :is-animation-active="animated">
      <Tooltip />
    </Sankey>
  </mt-chart>`,
  () => ({
    data: {
      nodes: [
        { name: "Search" },
        { name: "Social" },
        { name: "Product page" },
        { name: "Checkout" },
        { name: "Left the shop" },
      ],
      links: [
        { source: 0, target: 2, value: 30 },
        { source: 1, target: 2, value: 20 },
        { source: 2, target: 3, value: 28 },
        { source: 2, target: 4, value: 22 },
      ],
    },
  }),
);

export const Sparkline = story(
  ["Sparkline", "Tooltip"],
  `<mt-chart style="max-width: 240px">
    <Sparkline :data="data" name-key="day" type="area" :height="48" :is-animation-active="animated">
      <Tooltip />
    </Sparkline>
  </mt-chart>`,
  () => ({
    data: [
      { day: "Mon", value: 820 },
      { day: "Tue", value: 932 },
      { day: "Wed", value: 901 },
      { day: "Thu", value: 934 },
      { day: "Fri", value: 1090 },
      { day: "Sat", value: 1180 },
    ],
  }),
);

export const BarList = story(
  ["BarList"],
  `<mt-chart style="max-width: 400px">
    <BarList :data="data" :is-animation-active="animated" />
  </mt-chart>`,
  () => ({
    data: [
      { name: "T-Shirt Basic", value: 1240 },
      { name: "Hoodie Classic", value: 820 },
      { name: "Sneaker Low", value: 610 },
      { name: "Cap", value: 330 },
    ],
  }),
);

export const Tracker = story(
  ["Tracker", "Tooltip"],
  `<mt-chart style="max-width: 400px">
    <Tracker :data="data" :height="32" :is-animation-active="animated">
      <Tooltip />
    </Tracker>
  </mt-chart>`,
  () => ({
    data: [
      { date: "2026-08-01", status: "up" },
      { date: "2026-08-02", status: "up" },
      { date: "2026-08-03", status: "degraded" },
      { date: "2026-08-04", status: "up" },
      { date: "2026-08-05", status: "down" },
      { date: "2026-08-06", status: "up" },
      { date: "2026-08-07", status: "maintenance" },
      { date: "2026-08-08", status: "up" },
      { date: "2026-08-09", status: "up" },
      { date: "2026-08-10", status: "up" },
    ],
  }),
);

export const Heatmap = story(
  ["Heatmap", "Tooltip"],
  `<mt-chart style="max-width: 480px">
    <Heatmap :data="data" :is-animation-active="animated">
      <Tooltip />
    </Heatmap>
  </mt-chart>`,
  () => ({
    data: ["Mon", "Tue", "Wed", "Thu", "Fri"].flatMap((day, dayIndex) =>
      ["09:00", "12:00", "15:00", "18:00", "21:00"].map((time, timeIndex) => ({
        x: time,
        y: day,
        value: 20 + ((dayIndex * 17 + timeIndex * 29) % 60),
      })),
    ),
  }),
);

export const CalendarHeatmap = story(
  ["CalendarHeatmap", "Tooltip"],
  `<mt-chart>
    <CalendarHeatmap :data="data" start="2026-01-01" end="2026-03-31" :week-start="1" :is-animation-active="animated">
      <Tooltip />
    </CalendarHeatmap>
  </mt-chart>`,
  () => ({
    data: Array.from({ length: 45 }, (_, index) => {
      const day = new Date(Date.UTC(2026, 0, 1 + index * 2));

      return { date: day.toISOString().slice(0, 10), value: 1 + ((index * 7) % 9) };
    }),
  }),
);

export const OpenTooltip = story(
  ["BarChart", "Bar", "CartesianGrid", "XAxis", "YAxis", "Tooltip", "Legend"],
  `<mt-chart>
    <BarChart :data="data" :height="300" :is-animation-active="animated">
      <CartesianGrid :vertical="false" />
      <XAxis data-key="month" :tick-line="false" :axis-line="false" />
      <YAxis :tick-line="false" :axis-line="false" />
      <Tooltip :default-index="2" />
      <Legend />
      <Bar data-key="online" name="Online" :radius="[4, 4, 0, 0]" :max-bar-size="32" />
      <Bar data-key="retail" name="Retail" :radius="[4, 4, 0, 0]" :max-bar-size="32" />
    </BarChart>
  </mt-chart>`,
  () => ({ data: channels }),
);
