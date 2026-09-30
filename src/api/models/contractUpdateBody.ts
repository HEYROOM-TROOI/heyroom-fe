/* eslint-disable */

export interface ContractUpdateBody {
  property_id?: string;
  room_id?: string;
  bed_id?: string;
  resident_id?: string;
  contract_type_id?: string;
  start_date?: string;
  /** @nullable */
  end_date?: string | null;
  /**
   * @minimum 0
   * @maximum 1000000000
   * @exclusiveMinimum
   */
  monthly_rent?: number;
  /**
   * @minimum 0
   * @maximum 1000000000
   */
  deposit_amount?: number;
  /**
   * @minimum 1
   * @maximum 31
   */
  payment_day?: number;
  /**
   * @minimum 0
   * @exclusiveMinimum
   */
  version: number;
}
