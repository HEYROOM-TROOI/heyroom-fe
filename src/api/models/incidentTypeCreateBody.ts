/* eslint-disable */

export interface IncidentTypeCreateBody {
  /**
   * @minLength 2
   * @maxLength 100
   */
  name: string;
  /**
   * @maxLength 1000
   * @nullable
   */
  description?: string | null;
  property_id?: string;
}
