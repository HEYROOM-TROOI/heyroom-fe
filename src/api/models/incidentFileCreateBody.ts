/* eslint-disable */

export interface IncidentFileCreateBody {
  /**
   * @minLength 1
   * @maxLength 200
   */
  incident_id: string;
  /** @minItems 1 */
  file_ids: string[];
}
