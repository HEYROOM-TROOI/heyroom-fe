/* eslint-disable */

export interface SchemaMigration {
  id: string;
  /**
   * @minLength 1
   * @maxLength 200
   */
  migration_name: string;
  /**
   * @minLength 1
   * @maxLength 200
   */
  applied_at: string;
  created_at: string;
  /** @nullable */
  updated_at: string | null;
  /** @nullable */
  deleted_at: string | null;
}
