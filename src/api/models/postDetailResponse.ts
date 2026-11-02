/* eslint-disable */
import type { PostDetailResponseData } from './postDetailResponseData';
import type { Error } from './error';

export interface PostDetailResponse {
  success: boolean;
  data?: PostDetailResponseData;
  /** @nullable */
  trace_id: string | null;
  timestamp: string;
  /** @nullable */
  errors: Error[] | null;
}
