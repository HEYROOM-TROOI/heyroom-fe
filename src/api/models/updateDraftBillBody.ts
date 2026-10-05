/* eslint-disable */
import type { BillItemInput } from './billItemInput';

export interface UpdateDraftBillBody {
  /**
   * @minimum 0
   * @exclusiveMinimum
   */
  version: number;
  due_date: string;
  /**
   * @minItems 1
   * @maxItems 20
   */
  items: BillItemInput[];
}
