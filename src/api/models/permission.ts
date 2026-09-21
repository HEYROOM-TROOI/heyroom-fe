/* eslint-disable */

export interface Permission {
  id: string;
  /**
   * @minLength 1
   * @maxLength 200
   */
  key: string;
  /**
   * @minLength 1
   * @maxLength 200
   */
  resource: string;
  /**
   * @minLength 1
   * @maxLength 200
   */
  action: string;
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
  created_at: string;
  /** @nullable */
  updated_at: string | null;
  /** @nullable */
  deleted_at: string | null;
}
