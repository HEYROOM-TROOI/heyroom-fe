/* eslint-disable */
import type { PolicyTargetEntryTargetType } from './policyTargetEntryTargetType';

export interface PolicyTargetEntry {
  targetType: PolicyTargetEntryTargetType;
  /** @nullable */
  targetId?: string | null;
}
