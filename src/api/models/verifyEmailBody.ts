/* eslint-disable */

export interface VerifyEmailBody {
  email: string;
  /** @pattern ^\d{6}$ */
  code: string;
}
