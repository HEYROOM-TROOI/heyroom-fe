/* eslint-disable */
import type { IncidentPriority } from './incidentPriority';

export interface ServiceTicketUpdateBody {
  /** @nullable */
  technician_id?: string | null;
  priority?: IncidentPriority;
}
