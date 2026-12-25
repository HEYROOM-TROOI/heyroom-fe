/* eslint-disable */
import type { IncidentListResponseData } from './incidentListResponseData';
import type { Error } from './error';

export interface IncidentListResponse {
  success: boolean;
  /** @nullable */
  data?: IncidentListResponseData;
  /** @nullable */
  trace_id: string | null;
  timestamp: string;
  /** @nullable */
  errors: Error[] | null;
}
