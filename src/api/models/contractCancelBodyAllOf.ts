/* eslint-disable */

export type ContractCancelBodyAllOf = {
  /**
   * @minLength 5
   * @maxLength 2000
   */
  reason: string;
  external_handoff_cancelled?: boolean;
};
