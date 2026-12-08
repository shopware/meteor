<script setup lang="ts">
import { MtChart, MtText } from "@shopware-ag/meteor-component-library";
import { Tooltip, Tracker } from "vccs";

const incidents: Record<string, string> = {
  "2026-09-17": "degraded",
  "2026-10-06": "down",
  "2026-10-07": "degraded",
  "2026-10-28": "maintenance",
  "2026-11-27": "degraded",
};

const data = Array.from({ length: 90 }, (_, index) => {
  const date = new Date(Date.UTC(2026, 8, 2 + index))
    .toISOString()
    .slice(0, 10);

  return { date, status: incidents[date] ?? "up" };
});

const daysUp = data.filter((day) => day.status === "up").length;
</script>

<template>
  <div>
    <mt-text size="xs" weight="semibold">Storefront API</mt-text>
    <mt-text size="xs" color="color-text-secondary-default">
      Up on {{ daysUp }} of the last {{ data.length }} days
    </mt-text>

    <mt-chart>
      <Tracker :data="data" :height="32">
        <Tooltip />
      </Tracker>
    </mt-chart>
  </div>
</template>
