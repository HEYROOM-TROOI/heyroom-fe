/* eslint-disable */
import type { PostMutationResponseData } from './postMutationResponseData';
import type { Error } from './error';

export interface PostMutationResponse {
  success: boolean;
  data?: PostMutationResponseData;
  /** @nullable */
  trace_id: string | null;
  timestamp: string;
  /** @nullable */
  errors: Error[] | null;
}
