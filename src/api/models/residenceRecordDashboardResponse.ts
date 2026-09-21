/* eslint-disable */
import type { ResidenceRecordDashboard } from './residenceRecordDashboard';
import type { Error } from './error';

export interface ResidenceRecordDashboardResponse {
  success: boolean;
  data?: ResidenceRecordDashboard;
  /** @nullable */
  trace_id: string | null;
  timestamp: string;
  /** @nullable */
  errors: Error[] | null;
}
