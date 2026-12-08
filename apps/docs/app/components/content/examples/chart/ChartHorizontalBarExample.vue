<script setup lang="ts">
import { MtChart } from "@shopware-ag/meteor-component-library";
import { Bar, BarChart, CartesianGrid, Tooltip, XAxis, YAxis } from "vccs";

const data = [
  { product: "Trail Running Shoe", revenue: 18420 },
  { product: "Merino Base Layer", revenue: 15980 },
  { product: "Waterproof Shell Jacket", revenue: 14760 },
  { product: "Hiking Backpack 30 L", revenue: 12340 },
  { product: "Insulated Bottle 1 L", revenue: 9870 },
  { product: "Trekking Poles", revenue: 8450 },
  { product: "Down Vest", revenue: 7120 },
  { product: "Wool Hiking Socks", revenue: 5960 },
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
    <BarChart :data="data" layout="vertical" :height="340">
      <CartesianGrid :horizontal="false" />
      <XAxis
        type="number"
        :tick-line="false"
        :axis-line="false"
        :tick-formatter="formatTick"
      />
      <YAxis
        type="category"
        data-key="product"
        :width="160"
        :tick-line="false"
        :axis-line="false"
      />
      <Tooltip :formatter="formatRevenue" />
      <Bar
        data-key="revenue"
        name="Revenue"
        :radius="[0, 4, 4, 0]"
        :max-bar-size="24"
      />
    </BarChart>
  </mt-chart>
</template>
