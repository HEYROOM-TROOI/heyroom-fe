/* eslint-disable */

export interface SchemaMigrationCreateBody {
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
}
