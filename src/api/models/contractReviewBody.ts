/* eslint-disable */
import type { ContractReviewBodyDecision } from './contractReviewBodyDecision';

export interface ContractReviewBody {
  /**
   * @minimum 0
   * @exclusiveMinimum
   */
  version: number;
  decision: ContractReviewBodyDecision;
  /** @maxLength 1000 */
  comment?: string;
}
