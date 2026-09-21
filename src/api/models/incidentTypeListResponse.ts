/* eslint-disable */
import type { IncidentTypeListData } from './incidentTypeListData';
import type { Error } from './error';

export interface IncidentTypeListResponse {
  success: boolean;
  data?: IncidentTypeListData;
  /** @nullable */
  trace_id: string | null;
  timestamp: string;
  /** @nullable */
  errors: Error[] | null;
}
