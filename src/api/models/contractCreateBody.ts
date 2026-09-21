/* eslint-disable */
import type { ContractCreateBodyStatus } from './contractCreateBodyStatus';

export interface ContractCreateBody {
  /** Resident ID */
  resident_id: string;
  /**
   * Contract number (Mã HĐ)
   * @minLength 1
   * @maxLength 100
   */
  contract_number: string;
  /**
   * Contract name (Tên HĐ)
   * @maxLength 255
   */
  contract_name?: string;
  /** Contract Type ID (Loại HĐ) */
  contract_type_id: string;
  /** Description (Mô tả) */
  description?: string;
  /**
   * Rent amount (Giá thuê)
   * @minimum 0
   * @exclusiveMinimum
   */
  rent_amount?: number;
  /**
   * Deposit amount (Tiền coc)
   * @minimum 0
   * @exclusiveMinimum
   */
  deposit_amount?: number;
  /**
   * Payment day (Chu kỳ TT: 1-31)
   * @minimum 1
   * @maximum 31
   */
  payment_day?: number;
  /** Signed date (Ngày ký) */
  signed_date?: string;
  /** Expiry date (Ngày hết hạn) */
  expiry_date?: string;
  /** Contract status (Trạng thái hợp đồng): draft, active, expired, cancelled, terminated, pending (default: draft) */
  status?: ContractCreateBodyStatus;
}
