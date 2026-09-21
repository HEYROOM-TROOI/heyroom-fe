/* eslint-disable */
import type { IncidentBaseEditSyncError } from './incidentBaseEditSyncError';

/**
 * @nullable
 */
export type IncidentBaseEditSyncResult = {
  batch_id: string;
  /** @minimum 0 */
  total: number;
  /** @minimum 0 */
  synced: number;
  /** @minimum 0 */
  failed: number;
  /** @minimum 0 */
  unknown: number;
  /** @minimum 0 */
  skipped: number;
  /** @minimum 0 */
  superseded: number;
  has_more: boolean;
  /** @minimum 0 */
  error_count: number;
  errors_truncated: boolean;
  /** @maxItems 100 */
  errors: IncidentBaseEditSyncError[];
  started_at: string;
  completed_at: string;
} | null;
