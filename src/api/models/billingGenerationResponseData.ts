/* eslint-disable */
import type { BillListItem } from './billListItem';

/**
 * @nullable
 */
export type BillingGenerationResponseData = {
  created: number;
  skipped_existing: number;
  bills: BillListItem[];
} | null;
