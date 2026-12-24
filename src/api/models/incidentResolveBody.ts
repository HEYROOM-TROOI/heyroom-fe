/* eslint-disable */

export interface IncidentResolveBody {
  /**
   * @maxLength 2000
   * @nullable
   */
  note?: string | null;
  /**
   * @minimum 0
   * @maximum 1000000000
   * @nullable
   */
  cost?: number | null;
  /** @maxItems 6 */
  photo_ids?: string[];
}
