/* eslint-disable */
import type { AiMyBillsBillsItemKind } from './aiMyBillsBillsItemKind';

export type AiMyBillsBillsItem = {
  id: string;
  room: string;
  period: string;
  kind: AiMyBillsBillsItemKind;
  /** @minimum 0 */
  to_pay: number;
  /** @minimum 0 */
  waiting: number;
  due_date: string;
  overdue: boolean;
};
