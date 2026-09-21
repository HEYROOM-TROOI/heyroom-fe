/* eslint-disable */
import type { PostDetail } from './postDetail';
import type { Error } from './error';

export interface PostResponse {
  success: boolean;
  data?: PostDetail;
  /** @nullable */
  trace_id: string | null;
  timestamp: string;
  /** @nullable */
  errors: Error[] | null;
}
