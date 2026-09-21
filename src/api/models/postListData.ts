/* eslint-disable */
import type { PostListItem } from './postListItem';

/**
 * @nullable
 */
export type PostListData = {
  count: number;
  rows: PostListItem[];
  page: number;
  pageSize: number;
} | null;
