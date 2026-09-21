/* eslint-disable */
import type { IncidentListItemBaseSyncStatus } from './incidentListItemBaseSyncStatus';
import type { IncidentListItemBaseEditStatus } from './incidentListItemBaseEditStatus';

export interface IncidentListItem {
  id: string;
  title: string;
  /** @nullable */
  code: string | null;
  /** @nullable */
  type_id: string | null;
  /** @nullable */
  room_id: string | null;
  /** @nullable */
  reporter_id: string | null;
  /** @nullable */
  technician_id: string | null;
  /** @nullable */
  type_name: string | null;
  /** @nullable */
  room_name: string | null;
  /** @nullable */
  apartment_name: string | null;
  /** @nullable */
  building_name: string | null;
  /** @nullable */
  reporter_name: string | null;
  /** @nullable */
  technician_name: string | null;
  priority: string;
  status: string;
  /** @nullable */
  deadline: string | null;
  created_at: string;
  /** @nullable */
  updated_at: string | null;
  base_sync_status: IncidentListItemBaseSyncStatus;
  /** @minimum 0 */
  base_sync_attempts: number;
  /** @nullable */
  base_job_id: string | null;
  /** @nullable */
  base_job_link: string | null;
  /** @nullable */
  base_last_error: string | null;
  base_edit_status: IncidentListItemBaseEditStatus;
  /** @minimum 0 */
  base_edit_attempts: number;
  /** @nullable */
  base_edit_last_error: string | null;
  /** @pattern ^\d+$ */
  base_outbound_version: string;
  /** @pattern ^\d+$ */
  base_outbound_synced_version: string;
}
