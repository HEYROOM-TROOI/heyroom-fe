/* eslint-disable */
import type { ContractMonthlyRent } from './contractMonthlyRent';
import type { ContractDepositAmount } from './contractDepositAmount';
import type { ContractStatus } from './contractStatus';
import type { ContractTermsSnapshot } from './contractTermsSnapshot';
import type { ContractSignatureMethod } from './contractSignatureMethod';
import type { ContractRoomSummary } from './contractRoomSummary';
import type { ContractPropertySummary } from './contractPropertySummary';

export interface Contract {
  id: string;
  contract_number: string;
  contract_type_id: string;
  property_id: string;
  room_id: string;
  bed_id: string;
  resident_id: string;
  start_date: string;
  /** @nullable */
  end_date: string | null;
  /** @nullable */
  signed_at: string | null;
  monthly_rent: ContractMonthlyRent;
  deposit_amount: ContractDepositAmount;
  payment_day: number;
  status: ContractStatus;
  /** @nullable */
  termination_reason: string | null;
  /** @nullable */
  terminated_at: string | null;
  /**
   * @minimum 0
   * @exclusiveMinimum
   */
  version: number;
  /** @nullable */
  terms_snapshot: ContractTermsSnapshot;
  signed_file_id: string;
  signature_method: ContractSignatureMethod;
  /** @nullable */
  signing_provider: string | null;
  /** @nullable */
  signing_reference: string | null;
  renewal_of_contract_id: string;
  /** @nullable */
  ended_at: string | null;
  draft_file_id?: string;
  room_summary?: ContractRoomSummary;
  property_summary?: ContractPropertySummary;
  created_at: string;
  updated_at: string;
}
