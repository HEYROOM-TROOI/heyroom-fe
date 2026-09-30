/* eslint-disable */

export interface ContractExecutionBody {
  /**
   * @minimum 0
   * @exclusiveMinimum
   */
  version: number;
  signed_file_id: string;
  signed_at?: string;
  /** @maxLength 255 */
  signing_reference?: string;
}
