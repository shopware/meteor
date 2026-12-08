<script setup lang="ts">
import { MtChart } from "@shopware-ag/meteor-component-library";
import { Label, Legend, Pie, PieChart, Tooltip } from "vccs";

const data = [
  { method: "PayPal", orders: 1840 },
  { method: "Credit card", orders: 1120 },
  { method: "Invoice", orders: 760 },
  { method: "Direct debit", orders: 430 },
  { method: "Apple Pay", orders: 290 },
];

const total = data.reduce((sum, row) => sum + row.orders, 0);

function formatOrders(value: unknown) {
  return Number(value).toLocaleString("en");
}
</script>

<template>
  <mt-chart>
    <PieChart :height="300">
      <Tooltip :formatter="formatOrders" />
      <Legend />
      <Pie
        :data="data"
        data-key="orders"
        name-key="method"
        :inner-radius="70"
        :outer-radius="100"
        :padding-angle="2"
        :corner-radius="4"
      >
        <Label
          position="center"
          :value="formatOrders(total)"
          fill="var(--color-text-primary-default)"
          font-size="24"
          font-weight="600"
        />
      </Pie>
    </PieChart>
  </mt-chart>
</template>
