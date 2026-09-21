/* eslint-disable */

export interface DeleteAccountByOtp {
  email: string;
  /** @pattern ^\d{6}$ */
  code: string;
}
