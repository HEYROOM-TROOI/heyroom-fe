/* eslint-disable */
import type { PostRevisionEditorialCategory } from './postRevisionEditorialCategory';
import type { PostLocale } from './postLocale';
import type { PostRevisionDecision } from './postRevisionDecision';

/**
 * @nullable
 */
export type PostRevision = {
  id: string;
  /**
   * @minimum 0
   * @exclusiveMinimum
   */
  revision_number: number;
  title: string;
  content: string;
  /** @nullable */
  excerpt: string | null;
  /** @nullable */
  seo_title: string | null;
  /** @nullable */
  seo_description: string | null;
  cover_file_id: string;
  editorial_category: PostRevisionEditorialCategory;
  locale: PostLocale;
  submitted_at: string;
  /** @nullable */
  reviewed_at: string | null;
  /** @nullable */
  decision: PostRevisionDecision;
  /** @nullable */
  review_note: string | null;
} | null;
