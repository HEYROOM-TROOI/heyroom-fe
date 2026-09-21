/* eslint-disable */

export interface IncidentCreateBody {
  /**
   * @minLength 1
   * @maxLength 200
   */
  title: string;
  /**
   * @minLength 1
   * @maxLength 200
   */
  description: string;
  /**
   * @minLength 1
   * @maxLength 200
   */
  type_id: string;
  /**
   * @minLength 1
   * @maxLength 200
   */
  room_id: string;
  /**
   * @minLength 1
   * @maxLength 200
   */
  reporter_id: string;
  /**
   * @minLength 1
   * @maxLength 200
   * @nullable
   */
  technician_id?: string | null;
  /**
   * @minLength 1
   * @maxLength 200
   */
  priority?: string;
  /**
   * @minLength 1
   * @maxLength 200
   */
  status?: string;
}
