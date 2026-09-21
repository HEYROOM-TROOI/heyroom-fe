/* eslint-disable */
import type { IncidentBaseEditSyncErrorStatus } from './incidentBaseEditSyncErrorStatus';

export interface IncidentBaseEditSyncError {
  incident_id: string;
  /** @nullable */
  base_job_id: string | null;
  status: IncidentBaseEditSyncErrorStatus;
  retryable: boolean;
  /** @nullable */
  message: string | null;
}
