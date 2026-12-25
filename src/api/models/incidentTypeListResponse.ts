/* eslint-disable */
import type { IncidentTypeListResponseData } from './incidentTypeListResponseData';
import type { Error } from './error';

export interface IncidentTypeListResponse {
  success: boolean;
  /** @nullable */
  data?: IncidentTypeListResponseData;
  /** @nullable */
  trace_id: string | null;
  timestamp: string;
  /** @nullable */
  errors: Error[] | null;
}
