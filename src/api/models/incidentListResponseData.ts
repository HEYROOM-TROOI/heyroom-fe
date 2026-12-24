/* eslint-disable */
import type { Incident } from './incident';
import type { IncidentListResponseDataSummary } from './incidentListResponseDataSummary';

/**
 * @nullable
 */
export type IncidentListResponseData = {
  count: number;
  rows: Incident[];
  page: number;
  pageSize: number;
  summary: IncidentListResponseDataSummary;
} | null;
