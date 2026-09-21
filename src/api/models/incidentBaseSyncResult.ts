/* eslint-disable */
import type { IncidentBaseSyncResultMode } from './incidentBaseSyncResultMode';

/**
 * @nullable
 */
export type IncidentBaseSyncResult = {
  workflowId: string;
  mode: IncidentBaseSyncResultMode;
  /** @minimum 0 */
  fetched: number;
  /** @minimum 0 */
  created: number;
  /** @minimum 0 */
  skipped: number;
  /** @minimum 0 */
  failed: number;
  /** @minimum 0 */
  pages: number;
  /** @nullable */
  lastCreatedAt: string | null;
  /** @nullable */
  lastJobId: string | null;
  startedAt: string;
  completedAt: string;
} | null;
