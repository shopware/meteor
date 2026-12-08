<script setup lang="ts">
import { MtCard, MtChart, MtText } from "@shopware-ag/meteor-component-library";
import { Sparkline, Tooltip } from "vccs";

const ordersPerDay = [
  123, 102, 100, 102, 109, 117, 121, 122, 98, 102, 101, 106, 124, 134, 140, 110,
  100, 107, 116, 123, 140, 146, 116, 108, 117, 122, 128, 153, 139, 112,
];
const ordersBefore = 3162;

const orders = ordersPerDay.reduce((sum, value) => sum + value, 0);
const change = new Intl.NumberFormat("en", {
  style: "percent",
  maximumFractionDigits: 1,
  signDisplay: "always",
}).format((orders - ordersBefore) / ordersBefore);
</script>

<template>
  <mt-card title="Orders" subtitle="Last 30 days">
    <mt-text size="2xl" weight="semibold">
      {{ orders.toLocaleString("en") }}
    </mt-text>
    <mt-text size="xs" color="color-text-secondary-default">
      {{ change }} against the 30 days before
    </mt-text>

    <mt-chart>
      <Sparkline :data="ordersPerDay" type="area" :height="56">
        <Tooltip />
      </Sparkline>
    </mt-chart>
  </mt-card>
</template>
