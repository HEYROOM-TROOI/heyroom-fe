/* eslint-disable */
import type { IncidentOrigin } from './incidentOrigin';
import type { IncidentViewer } from './incidentViewer';
import type { IncidentAction } from './incidentAction';
import type { IncidentPriority } from './incidentPriority';
import type { IncidentStatus } from './incidentStatus';

export interface Incident {
  id: string;
  code: string;
  origin: IncidentOrigin;
  viewer: IncidentViewer;
  actions: IncidentAction[];
  property_id: string;
  property_name: string;
  room_id: string;
  room_name: string;
  type_id: string;
  /** @nullable */
  type_name: string | null;
  reporter_id: string;
  /** @nullable */
  reporter_name: string | null;
  /** @nullable */
  reporter_phone: string | null;
  technician_id: string;
  /** @nullable */
  technician_name: string | null;
  /** @nullable */
  technician_phone: string | null;
  title: string;
  /** @nullable */
  description: string | null;
  priority: IncidentPriority;
  status: IncidentStatus;
  /** @nullable */
  scheduled_at: string | null;
  /** @nullable */
  actual_cost: number | null;
  /** @nullable */
  resolution_note: string | null;
  reopened_count: number;
  /** @nullable */
  resolved_at: string | null;
  /** @nullable */
  closed_at: string | null;
  created_at: string;
  updated_at: string;
}
