/* eslint-disable */

export interface IncidentFile {
  id: string;
  /**
   * @minLength 1
   * @maxLength 200
   */
  incident_id: string;
  /**
   * @minLength 1
   * @maxLength 200
   */
  file_id: string;
  created_at: string;
  /** @nullable */
  updated_at: string | null;
  /** @nullable */
  deleted_at: string | null;
}
