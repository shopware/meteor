<script setup lang="ts">
import { MtChart } from "@shopware-ag/meteor-component-library";
import {
  Bar,
  CartesianGrid,
  ComposedChart,
  Legend,
  Line,
  Tooltip,
  XAxis,
  YAxis,
} from "vccs";

const data = [
  { month: "Jan", orders: 1850, target: 1800 },
  { month: "Feb", orders: 1710, target: 1800 },
  { month: "Mar", orders: 1960, target: 1900 },
  { month: "Apr", orders: 1970, target: 2000 },
  { month: "May", orders: 2110, target: 2100 },
  { month: "Jun", orders: 2180, target: 2200 },
  { month: "Jul", orders: 2090, target: 2200 },
  { month: "Aug", orders: 2190, target: 2200 },
  { month: "Sep", orders: 2340, target: 2300 },
  { month: "Oct", orders: 2530, target: 2400 },
  { month: "Nov", orders: 3420, target: 3200 },
  { month: "Dec", orders: 3600, target: 3400 },
];

function formatOrders(value: unknown) {
  return Number(value).toLocaleString("en");
}
</script>

<template>
  <mt-chart>
    <ComposedChart :data="data" :height="300">
      <CartesianGrid :vertical="false" />
      <XAxis data-key="month" :tick-line="false" :axis-line="false" />
      <YAxis
        :tick-line="false"
        :axis-line="false"
        :tick-formatter="formatOrders"
      />
      <Tooltip :formatter="formatOrders" />
      <Legend />
      <Bar
        data-key="orders"
        name="Orders"
        :radius="[4, 4, 0, 0]"
        :max-bar-size="32"
      />
      <Line
        type="monotone"
        data-key="target"
        name="Target"
        :stroke-width="2"
        :dot="false"
      />
    </ComposedChart>
  </mt-chart>
</template>
