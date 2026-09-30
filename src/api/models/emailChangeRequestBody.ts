/* eslint-disable */

export interface EmailChangeRequestBody {
  new_email: string;
  /**
   * @minLength 1
   * @maxLength 128
   */
  confirm_password?: string;
  /** @pattern ^\d{6}$ */
  confirm_otp?: string;
}
