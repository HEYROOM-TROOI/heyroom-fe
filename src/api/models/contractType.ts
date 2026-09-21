/* eslint-disable */

export interface ContractType {
  id: string;
  /**
   * @minLength 1
   * @maxLength 200
   */
  code: string;
  /**
   * @minLength 1
   * @maxLength 200
   */
  name_vi: string;
  /**
   * @minLength 1
   * @maxLength 200
   */
  name_en: string;
  /**
   * @minLength 1
   * @maxLength 200
   */
  description: string;
  created_at: string;
  /** @nullable */
  updated_at: string | null;
  /** @nullable */
  deleted_at: string | null;
}
