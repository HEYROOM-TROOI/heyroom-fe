/* eslint-disable */
import type { AiMyBillsType } from './aiMyBillsType';
import type { AiMyBillsBillsItem } from './aiMyBillsBillsItem';

export interface AiMyBills {
  type: AiMyBillsType;
  /** @maxItems 5 */
  bills: AiMyBillsBillsItem[];
}
