/* eslint-disable */
import type { OwnerApplicationReviewBodyDecision } from './ownerApplicationReviewBodyDecision';

export interface OwnerApplicationReviewBody {
  decision: OwnerApplicationReviewBodyDecision;
  /**
   * @maxLength 3000
   * @nullable
   */
  review_note?: string | null;
}
