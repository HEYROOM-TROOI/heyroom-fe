/* eslint-disable */
import type { IncidentRoom } from './incidentRoom';
import type { Error } from './error';

export interface IncidentRoomsResponse {
  success: boolean;
  /** @nullable */
  data?: IncidentRoom[] | null;
  /** @nullable */
  trace_id: string | null;
  timestamp: string;
  /** @nullable */
  errors: Error[] | null;
}
