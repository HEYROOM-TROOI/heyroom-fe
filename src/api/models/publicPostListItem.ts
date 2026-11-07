/* eslint-disable */
import type { PostEditorialCategory } from './postEditorialCategory';
import type { PostLocale } from './postLocale';
import type { PublicPostCover } from './publicPostCover';

export interface PublicPostListItem {
  id: string;
  slug: string;
  title: string;
  /** @nullable */
  excerpt: string | null;
  editorial_category: PostEditorialCategory;
  locale: PostLocale;
  /** @nullable */
  author_display_name: string | null;
  cover: PublicPostCover;
  published_at: string;
  updated_at: string;
  /** @nullable */
  content_modified_at: string | null;
  /**
   * @minimum 0
   * @exclusiveMinimum
   */
  reading_minutes: number;
}
