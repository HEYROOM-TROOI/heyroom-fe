/* eslint-disable */
import type { IncidentTypeResponseData } from './incidentTypeResponseData';
import type { Error } from './error';

export interface IncidentTypeResponse {
  success: boolean;
  data?: IncidentTypeResponseData;
  /** @nullable */
  trace_id: string | null;
  timestamp: string;
  /** @nullable */
  errors: Error[] | null;
}
