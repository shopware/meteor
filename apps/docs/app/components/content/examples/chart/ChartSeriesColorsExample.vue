<script setup lang="ts">
import { MtChart } from "@shopware-ag/meteor-component-library";
import {
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  Tooltip,
  XAxis,
  YAxis,
} from "vccs";

const data = [
  { month: "Jan", mobile: 18200, desktop: 12400 },
  { month: "Feb", mobile: 17100, desktop: 11800 },
  { month: "Mar", mobile: 19600, desktop: 12900 },
  { month: "Apr", mobile: 20300, desktop: 12600 },
  { month: "May", mobile: 21800, desktop: 13100 },
  { month: "Jun", mobile: 22900, desktop: 12700 },
  { month: "Jul", mobile: 23400, desktop: 12200 },
  { month: "Aug", mobile: 24100, desktop: 12500 },
  { month: "Sep", mobile: 25300, desktop: 13400 },
  { month: "Oct", mobile: 27200, desktop: 14100 },
  { month: "Nov", mobile: 34800, desktop: 17600 },
  { month: "Dec", mobile: 36500, desktop: 18200 },
];

function formatSessions(value: unknown) {
  return Number(value).toLocaleString("en");
}
</script>

<template>
  <mt-chart
    style="
      --mt-chart-series-1: var(--color-purple-600);
      --mt-chart-series-2: var(--color-cyan-600);
    "
  >
    <LineChart :data="data" :height="300">
      <CartesianGrid :vertical="false" />
      <XAxis
        data-key="month"
        :tick-line="false"
        :axis-line="false"
        :padding="{ left: 16, right: 16 }"
      />
      <YAxis
        :tick-line="false"
        :axis-line="false"
        :tick-formatter="formatSessions"
      />
      <Tooltip :formatter="formatSessions" />
      <Legend />
      <Line
        type="monotone"
        data-key="mobile"
        name="Mobile"
        :stroke-width="2"
        :dot="false"
      />
      <Line
        type="monotone"
        data-key="desktop"
        name="Desktop"
        :stroke-width="2"
        :dot="false"
      />
    </LineChart>
  </mt-chart>
</template>
