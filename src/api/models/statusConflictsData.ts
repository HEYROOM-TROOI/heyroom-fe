/* eslint-disable */
import type { StatusConflictRow } from './statusConflictRow';

/**
 * @nullable
 */
export type StatusConflictsData = {
  generated_at: string;
  as_of: string;
  timezone: string;
  /** @nullable */
  selected_property_id: string | null;
  /** Exactly the rooms counted in occupancy.status_conflicts for the same scope */
  rows: StatusConflictRow[];
} | null;
