/* eslint-disable */

export interface FileVariant {
  id: string;
  /**
   * @minLength 1
   * @maxLength 200
   */
  file_id: string;
  /**
   * @minLength 1
   * @maxLength 200
   */
  variant_name: string;
  /**
   * @minLength 1
   * @maxLength 200
   */
  provider: string;
  /**
   * @minLength 1
   * @maxLength 200
   */
  bucket_name: string;
  /**
   * @minLength 1
   * @maxLength 200
   */
  object_key: string;
  /**
   * @minLength 1
   * @maxLength 200
   */
  mime_type: string;
  /**
   * @minLength 1
   * @maxLength 200
   */
  size_bytes: string;
  /**
   * @minLength 1
   * @maxLength 200
   */
  width: string;
  /**
   * @minLength 1
   * @maxLength 200
   */
  height: string;
  created_at: string;
  /** @nullable */
  updated_at: string | null;
  /** @nullable */
  deleted_at: string | null;
}
