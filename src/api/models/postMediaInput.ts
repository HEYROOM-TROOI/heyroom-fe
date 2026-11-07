/* eslint-disable */

export interface PostMediaInput {
  file_id: string;
  /**
   * @minLength 1
   * @maxLength 300
   */
  alt_text: string;
  /**
   * @maxLength 500
   * @nullable
   */
  caption?: string | null;
  /**
   * @maxLength 1000
   * @nullable
   */
  source_url?: string | null;
  /**
   * @maxLength 200
   * @nullable
   */
  credit?: string | null;
  /**
   * @maxLength 300
   * @nullable
   */
  license_info?: string | null;
}
