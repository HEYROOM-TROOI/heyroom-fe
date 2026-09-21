/* eslint-disable */
import type { PolicyTargetTargetDetails } from './policyTargetTargetDetails';

export interface PolicyTarget {
  id: string;
  policy_id: string;
  target_type: string;
  /** @nullable */
  target_id: string | null;
  /** @nullable */
  target_details?: PolicyTargetTargetDetails;
  /** @nullable */
  created_by: string | null;
  /** @nullable */
  updated_by: string | null;
  created_at: string;
  updated_at: string;
}
