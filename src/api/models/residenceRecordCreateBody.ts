/* eslint-disable */
import type { ResidenceRecordStatus } from './residenceRecordStatus';

export interface ResidenceRecordCreateBody {
  resident_id: string;
  status?: ResidenceRecordStatus;
  /**
   * @maxLength 5000
   * @nullable
   */
  processing_note?: string | null;
  /** @nullable */
  residence_start_date?: string | null;
  /** @nullable */
  residence_end_date?: string | null;
  /** @maxItems 20 */
  file_ids?: string[];
}
