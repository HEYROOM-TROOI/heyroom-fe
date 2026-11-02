/* eslint-disable */
import type { AdminReviewQueueItemEditorialCategory } from './adminReviewQueueItemEditorialCategory';
import type { PostLocale } from './postLocale';
import type { PostModerationStatus } from './postModerationStatus';
import type { AdminReviewQueueItemSubmittedBy } from './adminReviewQueueItemSubmittedBy';
import type { PostRevision } from './postRevision';

export interface AdminReviewQueueItem {
  id: string;
  /** @nullable */
  slug: string | null;
  title: string;
  /** @nullable */
  excerpt: string | null;
  editorial_category: AdminReviewQueueItemEditorialCategory;
  locale: PostLocale;
  status: PostModerationStatus;
  /** @nullable */
  published_at: string | null;
  /** @nullable */
  submitted_at: string | null;
  submitted_by: AdminReviewQueueItemSubmittedBy;
  has_pending_revision: boolean;
  pending_revision: PostRevision;
}
