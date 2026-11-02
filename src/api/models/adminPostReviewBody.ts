/* eslint-disable */
import type { PostReviewAction } from './postReviewAction';

export interface AdminPostReviewBody {
  action: PostReviewAction;
  /** @maxLength 2000 */
  reason?: string;
}
