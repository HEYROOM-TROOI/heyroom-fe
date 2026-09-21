/* eslint-disable */
import type { IncidentBaseEditSyncResult } from './incidentBaseEditSyncResult';
import type { Error } from './error';

export interface IncidentBaseEditSyncResponse {
  success: boolean;
  data?: IncidentBaseEditSyncResult;
  /** @nullable */
  trace_id: string | null;
  timestamp: string;
  /** @nullable */
  errors: Error[] | null;
}
