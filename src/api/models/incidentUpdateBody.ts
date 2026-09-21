/* eslint-disable */
import type { IncidentUpdateBodyPriority } from './incidentUpdateBodyPriority';
import type { IncidentUpdateBodyStatus } from './incidentUpdateBodyStatus';

export interface IncidentUpdateBody {
  /**
   * @minLength 1
   * @maxLength 200
   */
  title?: string;
  /**
   * @minLength 1
   * @maxLength 200
   */
  description?: string;
  /** @pattern ^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i */
  type_id?: string;
  /** @pattern ^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i */
  room_id?: string;
  /** @pattern ^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i */
  reporter_id?: string;
  /** @pattern ^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i */
  technician_id?: string;
  priority?: IncidentUpdateBodyPriority;
  status?: IncidentUpdateBodyStatus;
}
