/* eslint-disable */
import type { OwnerPostEditorialCategory } from './ownerPostEditorialCategory';
import type { PostLocale } from './postLocale';
import type { PostModerationStatus } from './postModerationStatus';
import type { OwnerPostCover } from './ownerPostCover';
import type { OwnerPostMedia } from './ownerPostMedia';
import type { PostMediaSnapshot } from './postMediaSnapshot';
import type { PostRevision } from './postRevision';

export interface OwnerPost {
  id: string;
  /** @nullable */
  slug: string | null;
  title: string;
  content: string;
  /** @nullable */
  excerpt: string | null;
  editorial_category: OwnerPostEditorialCategory;
  locale: PostLocale;
  visibility: string;
  status: PostModerationStatus;
  /** @nullable */
  author_display_name: string | null;
  cover: OwnerPostCover;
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
  body_images: OwnerPostMedia[];
  /** @maxItems 2 */
  body_media: PostMediaSnapshot[];
  /** @nullable */
  published_at: string | null;
  /** @nullable */
  submitted_at: string | null;
  /** @nullable */
  reviewed_at: string | null;
  /** @nullable */
  review_note: string | null;
  /** @minimum 0 */
  current_revision_number: number;
  pending_revision: PostRevision;
  created_at: string;
  updated_at: string;
}
