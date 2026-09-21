/* eslint-disable */
import type { IncidentFileListData } from './incidentFileListData';
import type { Error } from './error';

export interface IncidentFileListResponse {
  success: boolean;
  data?: IncidentFileListData;
  /** @nullable */
  trace_id: string | null;
  timestamp: string;
  /** @nullable */
  errors: Error[] | null;
}
