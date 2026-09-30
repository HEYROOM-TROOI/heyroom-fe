/* eslint-disable */

export interface ContractRenewBody {
  start_date: string;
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
