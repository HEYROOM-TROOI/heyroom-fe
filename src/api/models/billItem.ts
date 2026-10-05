/* eslint-disable */
import type { BillItemType } from './billItemType';
import type { BillItemQuantity } from './billItemQuantity';
import type { BillItemUnitPrice } from './billItemUnitPrice';
import type { BillItemAmount } from './billItemAmount';
import type { BillItemMetadata } from './billItemMetadata';

export interface BillItem {
  id: string;
  item_type: BillItemType;
  description: string;
  quantity: BillItemQuantity;
  unit_price: BillItemUnitPrice;
  amount: BillItemAmount;
  metadata: BillItemMetadata;
}
