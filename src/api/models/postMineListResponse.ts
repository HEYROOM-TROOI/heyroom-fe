/* eslint-disable */
import type { PostMineListResponseData } from './postMineListResponseData';
import type { Error } from './error';

export interface PostMineListResponse {
  success: boolean;
  /** @nullable */
  data?: PostMineListResponseData;
  /** @nullable */
  trace_id: string | null;
  timestamp: string;
  /** @nullable */
  errors: Error[] | null;
}
