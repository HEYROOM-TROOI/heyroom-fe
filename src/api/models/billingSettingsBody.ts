/* eslint-disable */

export interface BillingSettingsBody {
  /**
   * @minimum 0
   * @maximum 1000000
   * @nullable
   */
  electricity_unit_price: number | null;
  /**
   * @minimum 0
   * @maximum 1000000
   * @nullable
   */
  water_unit_price: number | null;
  /**
   * @minimum 0
   * @maximum 1000000000
   */
  service_amount: number;
  /**
   * @minimum 1
   * @maximum 31
   */
  due_day: number;
  /**
   * @nullable
   * @pattern ^\d{6}$
   */
  bank_bin: string | null;
  /**
   * @minLength 6
   * @maxLength 34
   * @nullable
   * @pattern ^[A-Za-z0-9]+$
   */
  bank_account_number: string | null;
  /**
   * @minLength 5
   * @maxLength 128
   * @nullable
   */
  bank_account_name: string | null;
}
