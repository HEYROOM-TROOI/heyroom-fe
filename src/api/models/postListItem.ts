/* eslint-disable */

export interface PostListItem {
  id: string;
  title: string;
  /** @nullable */
  thumbnail_id: string | null;
  target_type: string;
  status: string;
  is_featured: boolean;
  author_id: string;
  /** @nullable */
  author_name: string | null;
  /** @nullable */
  published_at: string | null;
  created_at: string;
  updated_at: string;
}
