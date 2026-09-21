/* eslint-disable */

export interface BillItem {
  id: string;
  bill_id: string;
  /**
   * @minLength 1
   * @maxLength 255
   */
  fee_name: string;
  /** @minimum 1 */
  quantity?: number;
  /** @minimum 0 */
  unit_price: number;
  created_at: string;
}
