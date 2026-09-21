/* eslint-disable */
import type { ContractUpdateBodyStatus } from './contractUpdateBodyStatus';

export interface ContractUpdateBody {
  /**
   * Contract number
   * @minLength 1
   * @maxLength 100
   */
  contract_number?: string;
  /**
   * Contract name
   * @maxLength 255
   */
  contract_name?: string;
  /** Contract Type ID */
  contract_type_id?: string;
  /** Description */
  description?: string;
  /**
   * Rent amount
   * @minimum 0
   * @exclusiveMinimum
   */
  rent_amount?: number;
  /**
   * Deposit amount
   * @minimum 0
   * @exclusiveMinimum
   */
  deposit_amount?: number;
  /**
   * Payment day
   * @minimum 1
   * @maximum 31
   */
  payment_day?: number;
  /** Signed date */
  signed_date?: string;
  /** Expiry date */
  expiry_date?: string;
  /** Contract status (Trạng thái hợp đồng): draft, active, expired, cancelled, terminated, pending */
  status?: ContractUpdateBodyStatus;
}
