/* eslint-disable */
import type { ResidenceRecordStatus } from './residenceRecordStatus';

export interface ResidenceRecord {
  id: string;
  resident_id: string;
  status: ResidenceRecordStatus;
  /** @nullable */
  processing_note: string | null;
  /** @nullable */
  residence_start_date: string | null;
  /** @nullable */
  residence_end_date: string | null;
  /** @nullable */
  processing_started_at: string | null;
  /** @nullable */
  submitted_at: string | null;
  file_ids: string[];
}
