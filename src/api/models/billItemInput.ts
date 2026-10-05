/* eslint-disable */
import type { BillItemType } from './billItemType';

export interface BillItemInput {
  item_type: BillItemType;
  /**
   * @minLength 1
   * @maxLength 255
   */
  description: string;
  /**
   * @minimum 0
   * @maximum 1000000
   */
  quantity: number;
  /**
   * @minimum 0
   * @maximum 1000000000
   */
  unit_price: number;
}
