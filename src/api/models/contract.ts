/* eslint-disable */

export interface Contract {
  /** Contract ID */
  id: string;
  /** Resident ID (Cư dân) */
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
   * @nullable
   */
  contract_name: string | null;
  /** Contract Type ID (Reference to contract_types table) */
  contract_type_id: string;
  /**
   * Description (Mô tả)
   * @nullable
   */
  description: string | null;
  /**
   * Rent amount (Giá thuê)
   * @minimum 0
   * @exclusiveMinimum
   * @nullable
   */
  rent_amount: number | null;
  /**
   * Deposit amount (Tiền coc)
   * @minimum 0
   * @exclusiveMinimum
   * @nullable
   */
  deposit_amount: number | null;
  /**
   * Payment day of month (Chu kỳ TT: 1-31)
   * @minimum 1
   * @maximum 31
   * @nullable
   */
  payment_day: number | null;
  /**
   * Signed date (Ngày ký)
   * @nullable
   */
  signed_date: string | null;
  /**
   * Expiry date (Ngày hết hạn)
   * @nullable
   */
  expiry_date: string | null;
  /**
   * Contract status (Trạng thái hợp đồng): draft, active, expired, cancelled, terminated, pending
   * @nullable
   */
  status: string | null;
  /** Created by (Tạo bởi) */
  created_by: string;
  /** Updated by (Cập nhật bởi) */
  updated_by: string;
  /** Created at */
  created_at: string;
  /** Updated at */
  updated_at: string;
  /**
   * Deleted at (soft delete)
   * @nullable
   */
  deleted_at: string | null;
}
