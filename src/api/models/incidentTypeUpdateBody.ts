/* eslint-disable */

export interface IncidentTypeUpdateBody {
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
}
