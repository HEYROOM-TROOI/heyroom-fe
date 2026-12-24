/* eslint-disable */
import type { IncidentDeletedResponseData } from './incidentDeletedResponseData';
import type { Error } from './error';

export interface IncidentDeletedResponse {
  success: boolean;
  /** @nullable */
  data?: IncidentDeletedResponseData;
  /** @nullable */
  trace_id: string | null;
  timestamp: string;
  /** @nullable */
  errors: Error[] | null;
}
