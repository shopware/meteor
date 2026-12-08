<script setup lang="ts">
import { MtChart } from "@shopware-ag/meteor-component-library";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  Tooltip,
  XAxis,
  YAxis,
} from "vccs";

const data = [
  { month: "Jan", storefront: 1240, marketplace: 610 },
  { month: "Feb", storefront: 1130, marketplace: 580 },
  { month: "Mar", storefront: 1320, marketplace: 640 },
  { month: "Apr", storefront: 1280, marketplace: 690 },
  { month: "May", storefront: 1390, marketplace: 720 },
  { month: "Jun", storefront: 1420, marketplace: 760 },
  { month: "Jul", storefront: 1350, marketplace: 740 },
  { month: "Aug", storefront: 1400, marketplace: 790 },
  { month: "Sep", storefront: 1510, marketplace: 830 },
  { month: "Oct", storefront: 1620, marketplace: 910 },
  { month: "Nov", storefront: 2140, marketplace: 1280 },
  { month: "Dec", storefront: 2260, marketplace: 1340 },
];

function formatOrders(value: unknown) {
  return Number(value).toLocaleString("en");
}
</script>

<template>
  <mt-chart>
    <BarChart :data="data" :height="300">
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
        data-key="storefront"
        name="Storefront"
        :radius="[4, 4, 0, 0]"
        :max-bar-size="32"
      />
      <Bar
        data-key="marketplace"
        name="Marketplace"
        :radius="[4, 4, 0, 0]"
        :max-bar-size="32"
      />
    </BarChart>
  </mt-chart>
</template>
