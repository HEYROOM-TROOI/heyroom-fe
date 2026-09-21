/* eslint-disable */
import type { IncidentBaseSyncAllResult } from './incidentBaseSyncAllResult';
import type { Error } from './error';

export interface IncidentBaseSyncAllResponse {
  success: boolean;
  data?: IncidentBaseSyncAllResult;
  /** @nullable */
  trace_id: string | null;
  timestamp: string;
  /** @nullable */
  errors: Error[] | null;
}
