/* eslint-disable */
import type { AdminDashboardData } from './adminDashboardData';
import type { Error } from './error';

export interface AdminDashboardResponse {
  success: boolean;
  data?: AdminDashboardData;
  /** @nullable */
  trace_id: string | null;
  timestamp: string;
  /** @nullable */
  errors: Error[] | null;
}
