/* eslint-disable */
import type { OwnerPostEditorialCategory } from './ownerPostEditorialCategory';
import type { PostLocale } from './postLocale';
import type { PostModerationStatus } from './postModerationStatus';
import type { OwnerPostCover } from './ownerPostCover';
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
