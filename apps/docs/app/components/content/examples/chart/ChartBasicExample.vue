<script setup lang="ts">
import { MtChart } from "@shopware-ag/meteor-component-library";
import { Area, AreaChart, CartesianGrid, Tooltip, XAxis, YAxis } from "vccs";

const data = [
  { month: "Jan", revenue: 42100 },
  { month: "Feb", revenue: 38400 },
  { month: "Mar", revenue: 51200 },
  { month: "Apr", revenue: 47300 },
  { month: "May", revenue: 58900 },
  { month: "Jun", revenue: 64200 },
  { month: "Jul", revenue: 60800 },
  { month: "Aug", revenue: 57400 },
  { month: "Sep", revenue: 66300 },
  { month: "Oct", revenue: 71900 },
  { month: "Nov", revenue: 84600 },
  { month: "Dec", revenue: 79200 },
];

const euro = new Intl.NumberFormat("en", {
  style: "currency",
  currency: "EUR",
  maximumFractionDigits: 0,
});
const compactEuro = new Intl.NumberFormat("en", {
  style: "currency",
  currency: "EUR",
  notation: "compact",
});

function formatRevenue(value: unknown) {
  return euro.format(Number(value));
}

function formatTick(value: unknown) {
  return compactEuro.format(Number(value));
}
</script>

<template>
  <mt-chart>
    <AreaChart :data="data" :height="300">
      <defs>
        <linearGradient id="chart-basic-revenue" x1="0" y1="0" x2="0" y2="1">
          <stop
            offset="0%"
            stop-color="var(--v-charts-series-1)"
            stop-opacity="0.3"
          />
          <stop
            offset="100%"
            stop-color="var(--v-charts-series-1)"
            stop-opacity="0"
          />
        </linearGradient>
      </defs>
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
        :tick-formatter="formatTick"
      />
      <Tooltip :formatter="formatRevenue" />
      <Area
        type="monotone"
        data-key="revenue"
        name="Revenue"
        :stroke-width="2"
        fill="url(#chart-basic-revenue)"
      />
    </AreaChart>
  </mt-chart>
</template>
