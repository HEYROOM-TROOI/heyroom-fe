/* eslint-disable */
import type { TenantDashboardData } from './tenantDashboardData';
import type { Error } from './error';

export interface TenantDashboardResponse {
  success: boolean;
  data?: TenantDashboardData;
  /** @nullable */
  trace_id: string | null;
  timestamp: string;
  /** @nullable */
  errors: Error[] | null;
}
