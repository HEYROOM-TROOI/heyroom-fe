/* eslint-disable */

export interface ContractFileCreateBody {
  /** Contract ID */
  contract_id: string;
  /**
   * File IDs
   * @minItems 1
   */
  file_ids: string[];
}
