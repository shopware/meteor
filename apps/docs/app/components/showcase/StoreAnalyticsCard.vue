<script setup lang="ts">
import MtCard from "@shopware-ag/meteor-component-library/MtCard";
import MtText from "@shopware-ag/meteor-component-library/MtText";
import MtButton from "@shopware-ag/meteor-component-library/MtButton";
import MtIcon from "@shopware-ag/meteor-component-library/MtIcon";
import MtHelpText from "@shopware-ag/meteor-component-library/MtHelpText";
import MtInset from "@shopware-ag/meteor-component-library/MtInset";
import MtChart from "@shopware-ag/meteor-component-library/MtChart";
import MtActionMenu from "@shopware-ag/meteor-component-library/MtActionMenu";
import MtActionMenuItem from "@shopware-ag/meteor-component-library/MtActionMenuItem";
import MtActionMenuGroup from "@shopware-ag/meteor-component-library/MtActionMenuGroup";
import {
  MtDropdownMenuRoot,
  MtDropdownMenuPortal,
  MtDropdownMenuTrigger,
  useSnackbar,
} from "@shopware-ag/meteor-component-library";
import { Area, AreaChart, CartesianGrid, Tooltip, XAxis, YAxis } from "vccs";
import ConfirmDialog from "./ConfirmDialog.vue";

const { addSnackbar } = useSnackbar();
const showRemove = ref(false);

function removeChart() {
  addSnackbar({ message: "Chart removed", variant: "error" });
}

// Fake a data reload: a progress snackbar that fills up, then flips to success.
function reloadData() {
  const snackbar = addSnackbar({
    variant: "progress",
    message: "Reloading data",
    progressPercentage: 0,
    successMessage: "Data reloaded",
  });

  [20, 45, 70, 90, 100].forEach((pct, i) => {
    window.setTimeout(
      () => {
        snackbar.progressPercentage = pct;
        if (pct === 100) snackbar.uploadState = "success";
      },
      (i + 1) * 400,
    );
  });
}

const revenueData = [
  { month: "Nov", revenue: 28.2 },
  { month: "Dec", revenue: 31.5 },
  { month: "Jan", revenue: 30.1 },
  { month: "Feb", revenue: 38.4 },
  { month: "Mar", revenue: 42.8 },
  { month: "Apr", revenue: 40.2 },
  { month: "May", revenue: 46.1 },
  { month: "Jun", revenue: 48.2 },
];
const totalRevenue = computed(() =>
  revenueData.reduce((total, row) => total + row.revenue, 0),
);
const formattedTotalRevenue = computed(
  () => `€${totalRevenue.value.toFixed(1)}k`,
);

const revenueGradientId = useId();
const formatRevenue = (value: unknown) => `€${Number(value).toFixed(1)}k`;
const formatRevenueTick = (value: unknown) => `€${Math.round(Number(value))}k`;
</script>

<template>
  <!-- Wrapper carries the scope id so the :deep rule can reach .mt-card__content. -->
  <div>
    <mt-card>
      <div class="flex flex-col gap-0">
        <div class="flex items-start justify-between gap-3">
          <div class="flex flex-col gap-1">
            <div class="inline-start">
              <mt-text size="s" weight="semibold">Total revenue</mt-text>
              <mt-help-text
                text="Net revenue across all sales channels, updated hourly."
              />
            </div>
            <mt-text size="xl" weight="bold">{{
              formattedTotalRevenue
            }}</mt-text>
          </div>
          <mt-dropdown-menu-root>
            <mt-dropdown-menu-trigger as-child>
              <mt-button
                variant="secondary"
                square
                size="small"
                aria-label="Analytics options"
              >
                <template #iconFront>
                  <mt-icon name="solid-ellipsis-h" size="14" />
                </template>
              </mt-button>
            </mt-dropdown-menu-trigger>

            <mt-dropdown-menu-portal>
              <mt-action-menu>
                <mt-action-menu-group>
                  <mt-action-menu-item icon="sync" @select="reloadData"
                    >Reload data</mt-action-menu-item
                  >
                </mt-action-menu-group>

                <mt-action-menu-group>
                  <mt-action-menu-item
                    icon="table"
                    @select="
                      addSnackbar({
                        message: 'Exported as CSV',
                        variant: 'success',
                      })
                    "
                    >Export as CSV</mt-action-menu-item
                  >
                  <mt-action-menu-item
                    icon="image"
                    @select="
                      addSnackbar({
                        message: 'Exported as SVG',
                        variant: 'success',
                      })
                    "
                    >Export as SVG</mt-action-menu-item
                  >
                  <mt-action-menu-item
                    icon="duplicate"
                    @select="
                      addSnackbar({
                        message: 'Chart duplicated',
                        variant: 'success',
                      })
                    "
                    >Duplicate</mt-action-menu-item
                  >
                </mt-action-menu-group>

                <mt-action-menu-group>
                  <mt-action-menu-item
                    icon="trash"
                    variant="critical"
                    @select="showRemove = true"
                    >Remove</mt-action-menu-item
                  >
                </mt-action-menu-group>
              </mt-action-menu>
            </mt-dropdown-menu-portal>
          </mt-dropdown-menu-root>
        </div>
        <mt-inset class="chart-inset">
          <mt-chart>
            <AreaChart :data="revenueData" :height="180">
              <defs>
                <linearGradient
                  :id="revenueGradientId"
                  x1="0"
                  y1="0"
                  x2="0"
                  y2="1"
                >
                  <stop
                    offset="0%"
                    stop-color="var(--v-charts-series-1)"
                    stop-opacity="0.3"
                  />
                  <stop
                    offset="100%"
                    stop-color="var(--v-charts-series-1)"
                    stop-opacity="0"
                  />
                </linearGradient>
              </defs>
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
                :tick-formatter="formatRevenueTick"
              />
              <Tooltip :formatter="formatRevenue" />
              <Area
                type="monotone"
                data-key="revenue"
                name="Revenue"
                :stroke-width="2"
                :fill="`url(#${revenueGradientId})`"
              />
            </AreaChart>
          </mt-chart>
        </mt-inset>
      </div>
    </mt-card>

    <confirm-dialog
      v-model:open="showRemove"
      title="Remove chart?"
      message="This chart will be removed from your dashboard. This action cannot be undone."
      confirm-label="Remove"
      @confirm="removeChart"
    />
  </div>
</template>

<style scoped>
/* The chart bleeds to the bottom edge, so drop this card's bottom padding.
   `.mt-card` lifts specificity above MtCard's own padding rule. */
:deep(.mt-card .mt-card__content) {
  padding-bottom: 0;
}
/* Bleed the chart toward the card's side edges (no top/bottom bleed); small
   asymmetric inline padding keeps the axis labels off the very edge. */
.chart-inset {
  --mt-inset-block-start: 0;
  --mt-inset-block-end: 0;
  padding-inline-end: var(--scale-size-16);
  padding-inline-start: var(--scale-size-6);
}
.inline-start {
  display: flex;
  align-items: center;
  gap: var(--scale-size-8);
  min-width: 0;
}
</style>
