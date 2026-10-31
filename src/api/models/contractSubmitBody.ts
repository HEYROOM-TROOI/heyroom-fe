/* eslint-disable */
import type { ContractSubmitBodySignatureMethod } from './contractSubmitBodySignatureMethod';

export interface ContractSubmitBody {
  /**
   * @minimum 0
   * @exclusiveMinimum
   */
  version: number;
  draft_file_id: string;
  signature_method: ContractSubmitBodySignatureMethod;
}
