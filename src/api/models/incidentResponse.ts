/* eslint-disable */
import type { IncidentDetail } from './incidentDetail';
import type { Error } from './error';

export interface IncidentResponse {
  success: boolean;
  data?: IncidentDetail;
  /** @nullable */
  trace_id: string | null;
  timestamp: string;
  /** @nullable */
  errors: Error[] | null;
}
