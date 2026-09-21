/* eslint-disable */
import type { IncidentFileResponseData } from './incidentFileResponseData';
import type { Error } from './error';

export interface IncidentFileResponse {
  success: boolean;
  data?: IncidentFileResponseData;
  /** @nullable */
  trace_id: string | null;
  timestamp: string;
  /** @nullable */
  errors: Error[] | null;
}
