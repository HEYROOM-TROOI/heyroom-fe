/* eslint-disable */
import type { ServiceTicketCategory } from './serviceTicketCategory';
import type { ServiceTicketStatus } from './serviceTicketStatus';
import type { IncidentPriority } from './incidentPriority';

export interface ServiceTicket {
  id: string;
  category: ServiceTicketCategory;
  status: ServiceTicketStatus;
  priority: IncidentPriority;
  /** @nullable */
  description: string | null;
  owner_name: string;
  /** @nullable */
  owner_phone: string | null;
  property_id: string;
  /** @nullable */
  property_name: string | null;
  room_id: string;
  /** @nullable */
  room_name: string | null;
  technician_id: string;
  /** @nullable */
  technician_name: string | null;
  /** @nullable */
  technician_phone: string | null;
  created_at: string;
  /** @nullable */
  last_message_at: string | null;
  /** @nullable */
  closed_at: string | null;
}
