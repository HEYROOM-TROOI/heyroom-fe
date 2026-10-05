/* eslint-disable */
import type { OwnerDashboardData } from './ownerDashboardData';
import type { Error } from './error';

export interface OwnerDashboardResponse {
  success: boolean;
  data?: OwnerDashboardData;
  /** @nullable */
  trace_id: string | null;
  timestamp: string;
  /** @nullable */
  errors: Error[] | null;
}
