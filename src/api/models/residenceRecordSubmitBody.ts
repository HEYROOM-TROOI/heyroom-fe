/* eslint-disable */

export interface ResidenceRecordSubmitBody {
  residence_start_date: string;
  /** @nullable */
  residence_end_date?: string | null;
  /**
   * @minItems 1
   * @maxItems 10
   */
  file_ids: string[];
}
