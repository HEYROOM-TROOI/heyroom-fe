/* eslint-disable */
import type { ServiceTicketCategory } from './serviceTicketCategory';
import type { IncidentPriority } from './incidentPriority';

export interface ServiceTicketCreateBody {
  category: ServiceTicketCategory;
  /**
   * @minLength 5
   * @maxLength 2000
   */
  body: string;
  /** @nullable */
  property_id?: string | null;
  /** @nullable */
  room_id?: string | null;
  priority?: IncidentPriority;
  /** @maxItems 5 */
  photo_ids?: string[];
}
