/* eslint-disable */
import type { ContractTypeDefaultRules } from './contractTypeDefaultRules';

export interface ContractType {
  id: string;
  /**
   * @nullable
   * @pattern ^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}$
   */
  owner_id: string | null;
  code: string;
  name_vi: string;
  /** @nullable */
  name_en: string | null;
  /** @nullable */
  description: string | null;
  /** @nullable */
  template: string | null;
  default_rules: ContractTypeDefaultRules;
  created_at: string;
  updated_at: string;
}
