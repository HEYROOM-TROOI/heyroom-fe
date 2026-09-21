/* eslint-disable */
import type { IncidentListData } from './incidentListData';
import type { Error } from './error';

export interface IncidentListResponse {
  success: boolean;
  data?: IncidentListData;
  /** @nullable */
  trace_id: string | null;
  timestamp: string;
  /** @nullable */
  errors: Error[] | null;
}
