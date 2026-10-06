/* eslint-disable */
import type { ContractTypeCreateBodyDefaultRules } from './contractTypeCreateBodyDefaultRules';

export interface ContractTypeCreateBody {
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
  default_rules?: ContractTypeCreateBodyDefaultRules;
}
