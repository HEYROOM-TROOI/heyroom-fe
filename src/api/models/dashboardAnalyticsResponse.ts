/* eslint-disable */
import type { DashboardAnalytics } from './dashboardAnalytics';
import type { Error } from './error';

export interface DashboardAnalyticsResponse {
  success: boolean;
  data?: DashboardAnalytics;
  /** @nullable */
  trace_id: string | null;
  timestamp: string;
  /** @nullable */
  errors: Error[] | null;
}
