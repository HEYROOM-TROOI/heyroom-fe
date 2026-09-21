/* eslint-disable */
import type { IncidentBaseSyncResult } from './incidentBaseSyncResult';
import type { Error } from './error';

export interface IncidentBaseSyncResponse {
  success: boolean;
  data?: IncidentBaseSyncResult;
  /** @nullable */
  trace_id: string | null;
  timestamp: string;
  /** @nullable */
  errors: Error[] | null;
}
