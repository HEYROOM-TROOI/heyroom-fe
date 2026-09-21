/* eslint-disable */

export interface ResidenceRecordUpdateBody {
  /**
   * @maxLength 255
   * @nullable
   */
  record_code: string | null;
  /** @nullable */
  registration_date: string | null;
  /** @nullable */
  expiration_date: string | null;
  /**
   * @maxLength 255
   * @nullable
   */
  processor: string | null;
  /**
   * @maxLength 5000
   * @nullable
   */
  note: string | null;
  /** @maxItems 10 */
  file_ids: string[];
}
