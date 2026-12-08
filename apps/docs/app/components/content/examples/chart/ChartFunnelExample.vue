<script setup lang="ts">
import { MtChart } from "@shopware-ag/meteor-component-library";
import { Funnel, FunnelChart, LabelList, Tooltip } from "vccs";

const data = [
  { step: "Product viewed", sessions: 12400 },
  { step: "Added to cart", sessions: 4860 },
  { step: "Checkout started", sessions: 2930 },
  { step: "Payment entered", sessions: 2310 },
  { step: "Order placed", sessions: 1980 },
];

function formatSessions(value: unknown) {
  return Number(value).toLocaleString("en");
}

function describeStep(row: Record<string, unknown>) {
  return `${row.step}: ${formatSessions(row.sessions)}`;
}
</script>

<template>
  <mt-chart>
    <FunnelChart :height="320" :margin="{ right: 160 }">
      <Tooltip :formatter="formatSessions" />
      <Funnel
        :data="data"
        data-key="sessions"
        name-key="step"
        last-shape-type="rectangle"
      >
        <LabelList
          position="right"
          :data-key="describeStep"
          fill="var(--v-charts-text)"
        />
      </Funnel>
    </FunnelChart>
  </mt-chart>
</template>
