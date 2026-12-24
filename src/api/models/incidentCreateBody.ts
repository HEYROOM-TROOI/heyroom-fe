/* eslint-disable */
import type { IncidentCreateBodyOrigin } from './incidentCreateBodyOrigin';
import type { IncidentPriority } from './incidentPriority';

export interface IncidentCreateBody {
  origin?: IncidentCreateBodyOrigin;
  room_id: string;
  type_id: string;
  /**
   * @minLength 3
   * @maxLength 255
   */
  title: string;
  /**
   * @maxLength 5000
   * @nullable
   */
  description?: string | null;
  priority?: IncidentPriority;
  /** @maxItems 6 */
  photo_ids?: string[];
}
