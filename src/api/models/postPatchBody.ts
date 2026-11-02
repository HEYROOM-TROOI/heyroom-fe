/* eslint-disable */
import type { PostEditorialCategory } from './postEditorialCategory';
import type { PostLocale } from './postLocale';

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
  cover_file_id?: string;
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
