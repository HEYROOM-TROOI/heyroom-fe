/* eslint-disable */

/**
 * @nullable
 */
export type PublicPostCover = {
  file_id: string;
  mime_type: string;
  url: string;
  /**
   * @maxLength 300
   * @nullable
   */
  alt_text: string | null;
  /**
   * @maxLength 500
   * @nullable
   */
  caption: string | null;
  /**
   * @maxLength 200
   * @nullable
   */
  credit: string | null;
} | null;
