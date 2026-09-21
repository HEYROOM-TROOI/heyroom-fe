/* eslint-disable */
import type { BillUpdateBodyStatus } from './billUpdateBodyStatus';

export interface BillUpdateBody {
  room_id?: string;
  resident_id?: string;
  /** @pattern ^\d{4}-\d{2}$ */
  billing_period?: string;
  due_date?: string;
  /** @maxLength 50 */
  payment_method?: string;
  notes?: string;
  /** @minimum 0 */
  total_amount?: number;
  status?: BillUpdateBodyStatus;
}
