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
  { month: "Jan", shop: 58400, marketplaces: 27100, pointOfSale: 12700 },
  { month: "Feb", shop: 54200, marketplaces: 25600, pointOfSale: 11600 },
  { month: "Mar", shop: 62100, marketplaces: 29400, pointOfSale: 13300 },
  { month: "Apr", shop: 59800, marketplaces: 28700, pointOfSale: 12800 },
  { month: "May", shop: 64300, marketplaces: 31200, pointOfSale: 14200 },
  { month: "Jun", shop: 65900, marketplaces: 32400, pointOfSale: 14100 },
  { month: "Jul", shop: 62700, marketplaces: 30800, pointOfSale: 13400 },
  { month: "Aug", shop: 64100, marketplaces: 32300, pointOfSale: 13900 },
  { month: "Sep", shop: 69200, marketplaces: 34600, pointOfSale: 14800 },
  { month: "Oct", shop: 73500, marketplaces: 37200, pointOfSale: 15400 },
  { month: "Nov", shop: 96400, marketplaces: 49100, pointOfSale: 17300 },
  { month: "Dec", shop: 101200, marketplaces: 51800, pointOfSale: 18500 },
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
    <BarChart :data="data" :height="300">
      <CartesianGrid :vertical="false" />
      <XAxis data-key="month" :tick-line="false" :axis-line="false" />
      <YAxis
        :tick-line="false"
        :axis-line="false"
        :tick-formatter="formatTick"
      />
      <Tooltip :formatter="formatRevenue" />
      <Legend />
      <Bar
        data-key="shop"
        name="Online shop"
        stack-id="revenue"
        :max-bar-size="40"
      />
      <Bar
        data-key="marketplaces"
        name="Marketplaces"
        stack-id="revenue"
        :max-bar-size="40"
      />
      <Bar
        data-key="pointOfSale"
        name="Point of sale"
        stack-id="revenue"
        :radius="[4, 4, 0, 0]"
        :max-bar-size="40"
      />
    </BarChart>
  </mt-chart>
</template>
