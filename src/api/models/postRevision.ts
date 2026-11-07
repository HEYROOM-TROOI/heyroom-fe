/* eslint-disable */
import type { PostMediaSnapshot } from './postMediaSnapshot';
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
  /** @nullable */
  cover_file_id: string | null;
  /**
   * @maxLength 300
   * @nullable
   */
  cover_alt_text: string | null;
  /**
   * @maxLength 500
   * @nullable
   */
  cover_caption: string | null;
  /**
   * @maxLength 1000
   * @nullable
   */
  cover_source_url: string | null;
  /**
   * @maxLength 200
   * @nullable
   */
  cover_credit: string | null;
  /**
   * @maxLength 300
   * @nullable
   */
  cover_license_info: string | null;
  /** @maxItems 2 */
  body_media: PostMediaSnapshot[];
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
