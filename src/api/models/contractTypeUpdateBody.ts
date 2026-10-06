/* eslint-disable */
import type { ContractTypeUpdateBodyDefaultRules } from './contractTypeUpdateBodyDefaultRules';

export interface ContractTypeUpdateBody {
  /**
   * @minLength 1
   * @maxLength 50
   */
  code: string;
  /**
   * @minLength 1
   * @maxLength 100
   */
  name_vi: string;
  /**
   * @minLength 1
   * @maxLength 100
   */
  name_en: string;
  /**
   * @minLength 1
   * @maxLength 5000
   */
  description: string;
  /**
   * @maxLength 100000
   * @nullable
   */
  template?: string | null;
  default_rules?: ContractTypeUpdateBodyDefaultRules;
}
