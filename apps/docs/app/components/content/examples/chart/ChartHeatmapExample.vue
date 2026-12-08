<script setup lang="ts">
import { MtChart } from "@shopware-ag/meteor-component-library";
import { Heatmap, Tooltip } from "vccs";

const ordersPerHour = {
  Mon: [
    3, 2, 1, 1, 1, 2, 5, 8, 13, 20, 22, 25, 30, 23, 21, 19, 23, 27, 30, 35, 37,
    24, 14, 7,
  ],
  Tue: [
    3, 2, 1, 1, 1, 2, 5, 8, 14, 15, 22, 24, 25, 21, 22, 18, 20, 24, 32, 35, 30,
    25, 13, 7,
  ],
  Wed: [
    3, 2, 1, 1, 1, 2, 5, 8, 14, 17, 22, 23, 29, 25, 20, 21, 21, 26, 34, 37, 34,
    28, 16, 7,
  ],
  Thu: [
    3, 2, 1, 1, 1, 2, 5, 9, 14, 17, 20, 25, 28, 27, 24, 19, 23, 24, 35, 37, 35,
    29, 14, 8,
  ],
  Fri: [
    3, 2, 1, 1, 1, 2, 5, 11, 13, 19, 23, 23, 29, 27, 23, 19, 25, 27, 33, 43, 40,
    26, 17, 7,
  ],
  Sat: [
    3, 2, 1, 1, 1, 2, 3, 6, 11, 29, 31, 36, 40, 40, 35, 31, 37, 28, 42, 41, 48,
    30, 17, 8,
  ],
  Sun: [
    4, 3, 1, 1, 1, 2, 4, 7, 10, 35, 35, 39, 44, 40, 37, 35, 43, 36, 43, 45, 44,
    38, 21, 9,
  ],
};

const data = Object.entries(ordersPerHour).flatMap(([weekday, hours]) =>
  hours.map((orders, hour) => ({ weekday, hour, orders })),
);

function formatHour(hour: string | number) {
  return `${String(hour).padStart(2, "0")}:00`;
}

function formatOrders(value: number) {
  return `${value} orders`;
}
</script>

<template>
  <mt-chart>
    <Heatmap
      :data="data"
      x-key="hour"
      y-key="weekday"
      data-key="orders"
      :x-tick-formatter="formatHour"
      :value-formatter="formatOrders"
    >
      <Tooltip />
    </Heatmap>
  </mt-chart>
</template>
