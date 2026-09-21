/* eslint-disable */
import type { DashboardSummary } from './dashboardSummary';
import type { Error } from './error';

export interface DashboardSummaryResponse {
  success: boolean;
  data?: DashboardSummary;
  /** @nullable */
  trace_id: string | null;
  timestamp: string;
  /** @nullable */
  errors: Error[] | null;
}
