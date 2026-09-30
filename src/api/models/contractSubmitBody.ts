/* eslint-disable */
import type { ContractSignatureMethod } from './contractSignatureMethod';

export interface ContractSubmitBody {
  /**
   * @minimum 0
   * @exclusiveMinimum
   */
  version: number;
  draft_file_id: string;
  signature_method: ContractSignatureMethod;
  /**
   * @minLength 2
   * @maxLength 80
   */
  signing_provider?: string;
}
