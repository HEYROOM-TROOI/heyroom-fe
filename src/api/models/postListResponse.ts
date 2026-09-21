/* eslint-disable */
import type { PostListData } from './postListData';
import type { Error } from './error';

export interface PostListResponse {
  success: boolean;
  data?: PostListData;
  /** @nullable */
  trace_id: string | null;
  timestamp: string;
  /** @nullable */
  errors: Error[] | null;
}
