/* eslint-disable */
import type { PostEditorialCategory } from './postEditorialCategory';
import type { PostLocale } from './postLocale';
import type { PostMediaInput } from './postMediaInput';

export interface PostPatchBody {
  /**
   * @minLength 1
   * @maxLength 255
   */
  title?: string;
  /**
   * @minLength 1
   * @maxLength 50000
   */
  content?: string;
  /**
   * @maxLength 600
   * @nullable
   */
  excerpt?: string | null;
  editorial_category?: PostEditorialCategory;
  locale?: PostLocale;
  /** @nullable */
  cover_file_id?: string | null;
  /**
   * @maxLength 300
   * @nullable
   */
  cover_alt_text?: string | null;
  /**
   * @maxLength 500
   * @nullable
   */
  cover_caption?: string | null;
  /**
   * @maxLength 1000
   * @nullable
   */
  cover_source_url?: string | null;
  /**
   * @maxLength 200
   * @nullable
   */
  cover_credit?: string | null;
  /**
   * @maxLength 300
   * @nullable
   */
  cover_license_info?: string | null;
  /** @maxItems 2 */
  body_images?: PostMediaInput[];
  /**
   * @maxLength 120
   * @nullable
   */
  author_display_name?: string | null;
  /**
   * @maxLength 255
   * @nullable
   */
  seo_title?: string | null;
  /**
   * @maxLength 500
   * @nullable
   */
  seo_description?: string | null;
}
