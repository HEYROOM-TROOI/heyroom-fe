/* eslint-disable */

export interface IncidentTypeCreateBody {
  /**
   * @minLength 1
   * @maxLength 200
   */
  name: string;
  /**
   * @minLength 1
   * @maxLength 200
   */
  description: string;
}
