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
  { month: "Jan", thisYear: 98200, lastYear: 84100 },
  { month: "Feb", thisYear: 91400, lastYear: 80300 },
  { month: "Mar", thisYear: 104800, lastYear: 88900 },
  { month: "Apr", thisYear: 101300, lastYear: 90200 },
  { month: "May", thisYear: 109700, lastYear: 93800 },
  { month: "Jun", thisYear: 112400, lastYear: 97100 },
  { month: "Jul", thisYear: 106900, lastYear: 95600 },
  { month: "Aug", thisYear: 110300, lastYear: 96400 },
  { month: "Sep", thisYear: 118600, lastYear: 101200 },
  { month: "Oct", thisYear: 126100, lastYear: 107500 },
  { month: "Nov", thisYear: 162800, lastYear: 139400 },
  { month: "Dec", thisYear: 171500, lastYear: 148300 },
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
        :tick-formatter="formatTick"
      />
      <Tooltip :formatter="formatRevenue" />
      <Legend />
      <Line
        type="monotone"
        data-key="thisYear"
        name="This year"
        :stroke-width="2"
        :dot="false"
      />
      <Line
        type="monotone"
        data-key="lastYear"
        name="Last year"
        :stroke-width="2"
        stroke-dasharray="4 4"
        :dot="false"
      />
    </LineChart>
  </mt-chart>
</template>
