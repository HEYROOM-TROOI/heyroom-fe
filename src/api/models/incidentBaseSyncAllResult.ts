/* eslint-disable */

/**
 * @nullable
 */
export type IncidentBaseSyncAllResult = {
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
  started_at: string;
  completed_at: string;
} | null;
