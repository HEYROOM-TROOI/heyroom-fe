/* eslint-disable */

export interface PublicPostBodyMedia {
  file_id: string;
  url: string;
  /** @maxLength 300 */
  alt_text: string;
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
}
