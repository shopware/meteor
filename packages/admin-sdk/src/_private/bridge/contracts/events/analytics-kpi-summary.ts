import { z } from 'zod';
import { serviceEventResponseSchema } from '../response-schema';
import type { ServiceEventContractEntry } from '../../types';

// Never `.strict()`, and open strings where publishers must tolerate new values: v1 may grow without breaking older SDKs.
const kpiSummaryRequestSchema = z.object({}).passthrough();

const instant = z.string().datetime({ offset: true });

const kpiComparisonSchema = z.object({
  value: z.number().finite(),
  previousValue: z.number().finite(),
  until: instant,
  previousUntil: instant,
  change: z.object({
    value: z.number().finite(),
    unit: z.string().min(1),
  }).nullable(),
});

const kpiEntryBaseSchema = z.object({
  name: z.string().min(1),
  label: z.string(),
  format: z.string().min(1),
});

const kpiEntrySchema = z.discriminatedUnion('available', [
  kpiEntryBaseSchema.extend({
    available: z.literal(true),
    value: z.number().finite(),
    comparison: kpiComparisonSchema.nullable(),
  }),
  kpiEntryBaseSchema.extend({
    available: z.literal(false),
    reason: z.string().min(1),
  }),
]);

const kpiSummaryResponseSchema = z.discriminatedUnion('status', [
  serviceEventResponseSchema.extend({
    status: z.literal('success'),
    generatedAt: instant,
    currency: z.string(),
    kpis: z.array(kpiEntrySchema),
  }).passthrough(),
  serviceEventResponseSchema.extend({
    status: z.literal('error'),
    code: z.string().min(1),
  }).passthrough(),
]);

export const analyticsKpiSummaryContracts: ServiceEventContractEntry[] = [
  ['analytics.kpi.summary.v1', {
    requestSchema: kpiSummaryRequestSchema,
    responseSchema: kpiSummaryResponseSchema,
  }],
];
