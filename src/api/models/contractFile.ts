/* eslint-disable */

export interface ContractFile {
  /** File record ID */
  id: string;
  /** Contract ID */
  contract_id: string;
  /** File ID (from files table) */
  file_id: string;
  /** Created by */
  created_by: string;
  /** Updated by */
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
