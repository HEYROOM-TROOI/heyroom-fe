/* eslint-disable */
import type { PostModerationStatus } from './postModerationStatus';
import type { AdminPostListItemEditorialCategory } from './adminPostListItemEditorialCategory';

export interface AdminPostListItem {
  id: string;
  title: string;
  /** @nullable */
  slug: string | null;
  status: PostModerationStatus;
  editorial_category: AdminPostListItemEditorialCategory;
  /** @nullable */
  author_name: string | null;
  /** @nullable */
  published_at: string | null;
  updated_at: string;
  has_pending_revision: boolean;
}
