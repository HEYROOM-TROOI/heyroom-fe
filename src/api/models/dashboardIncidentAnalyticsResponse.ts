/* eslint-disable */
import type { DashboardIncidentAnalytics } from './dashboardIncidentAnalytics';
import type { Error } from './error';

export interface DashboardIncidentAnalyticsResponse {
  success: boolean;
  data?: DashboardIncidentAnalytics;
  /** @nullable */
  trace_id: string | null;
  timestamp: string;
  /** @nullable */
  errors: Error[] | null;
}
