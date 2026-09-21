/* eslint-disable */
import type { PostDetailThumbnail } from './postDetailThumbnail';
import type { PostAuthor } from './postAuthor';

/**
 * @nullable
 */
export type PostDetail = {
  id: string;
  title: string;
  /** @nullable */
  content: string | null;
  /** @nullable */
  thumbnail_id: string | null;
  thumbnail: PostDetailThumbnail;
  target_type: string;
  target_ids: string[];
  status: string;
  is_featured: boolean;
  author_id: string;
  author: PostAuthor;
  /** @nullable */
  published_at: string | null;
  created_at: string;
  updated_at: string;
} | null;
