import { analyticsDashboardsChangedContracts } from './analytics-dashboards-changed';
import { analyticsKpiSummaryContracts } from './analytics-kpi-summary';
import { copilotChatPromptContracts } from './copilot-chat-prompt';
import type { ServiceEventContractEntry } from '../../types';

export const eventContracts: ServiceEventContractEntry[] = [
  ...copilotChatPromptContracts,
  ...analyticsDashboardsChangedContracts,
  ...analyticsKpiSummaryContracts,
];
