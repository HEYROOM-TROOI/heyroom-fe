/* eslint-disable */
import type { ReporterDetail } from './reporterDetail';
import type { TechnicianDetail } from './technicianDetail';
import type { IncidentDetailSource } from './incidentDetailSource';
import type { IncidentDetailBaseSyncStatus } from './incidentDetailBaseSyncStatus';
import type { IncidentDetailBaseEditStatus } from './incidentDetailBaseEditStatus';

/**
 * @nullable
 */
export type IncidentDetail = {
  id: string;
  title: string;
  /** @nullable */
  code: string | null;
  /** @nullable */
  description: string | null;
  /** @nullable */
  type_id: string | null;
  /** @nullable */
  room_id: string | null;
  /** @nullable */
  reporter_id?: string | null;
  /** @nullable */
  technician_id?: string | null;
  /** @nullable */
  type_name: string | null;
  /** @nullable */
  room_name: string | null;
  /** @nullable */
  apartment_name: string | null;
  /** @nullable */
  building_name: string | null;
  reporter: ReporterDetail;
  technician: TechnicianDetail;
  priority: string;
  status: string;
  /** @nullable */
  deadline: string | null;
  created_at: string;
  /** @nullable */
  updated_at: string | null;
  source?: IncidentDetailSource;
  /** @nullable */
  created_by?: string | null;
  /** @nullable */
  updated_by?: string | null;
  base_sync_status?: IncidentDetailBaseSyncStatus;
  /** @minimum 0 */
  base_sync_attempts?: number;
  /** @nullable */
  base_job_id?: string | null;
  /** @nullable */
  base_workflow_id?: string | null;
  /** @nullable */
  base_stage_id?: string | null;
  /** @nullable */
  base_stage_name?: string | null;
  /** @nullable */
  base_job_link?: string | null;
  /** @nullable */
  base_state?: string | null;
  /** @nullable */
  base_status?: string | null;
  base_is_archive?: boolean;
  /** @nullable */
  base_creator_id?: string | null;
  /** @nullable */
  base_creator_username?: string | null;
  /** @nullable */
  base_assignee_id?: string | null;
  /** @nullable */
  base_assignee_username?: string | null;
  /** @nullable */
  base_repair_type?: string | null;
  /** @nullable */
  base_booker?: string | null;
  /** @nullable */
  base_priority?: string | null;
  /** @nullable */
  base_housing_type?: string | null;
  /** @nullable */
  base_building?: string | null;
  /** @nullable */
  base_area?: string | null;
  /** @nullable */
  base_created_at?: string | null;
  /** @nullable */
  base_updated_at?: string | null;
  /** @nullable */
  base_finished_at?: string | null;
  /** @nullable */
  base_stage_started_at?: string | null;
  /** @nullable */
  base_stage_deadline?: string | null;
  /** @nullable */
  base_deadline?: string | null;
  /** @nullable */
  base_synced_at?: string | null;
  /** @nullable */
  base_last_error?: string | null;
  /** @nullable */
  base_http_status?: number | null;
  /** @nullable */
  base_response_code?: number | null;
  /** @nullable */
  base_sync_requested_at?: string | null;
  /** @nullable */
  base_sync_completed_at?: string | null;
  base_edit_status: IncidentDetailBaseEditStatus;
  /** @minimum 0 */
  base_edit_attempts: number;
  /** @nullable */
  base_edit_last_error: string | null;
  /** @pattern ^\d+$ */
  base_outbound_version: string;
  /** @pattern ^\d+$ */
  base_outbound_synced_version: string;
} | null;
