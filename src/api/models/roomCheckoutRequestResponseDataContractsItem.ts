/* eslint-disable */
import type { RoomCheckoutRequestResponseDataContractsItemContractType } from './roomCheckoutRequestResponseDataContractsItemContractType';
import type { RoomCheckoutRequestResponseDataContractsItemContractFilesItem } from './roomCheckoutRequestResponseDataContractsItemContractFilesItem';

export type RoomCheckoutRequestResponseDataContractsItem = {
  id: string;
  resident_id: string;
  contract_number: string;
  /** @nullable */
  contract_name: string | null;
  contract_type_id: string;
  /** @nullable */
  contract_type: RoomCheckoutRequestResponseDataContractsItemContractType;
  /** @nullable */
  description: string | null;
  /** @nullable */
  rent_amount: number | null;
  /** @nullable */
  deposit_amount: number | null;
  /** @nullable */
  payment_day: number | null;
  /** @nullable */
  signed_date: string | null;
  /** @nullable */
  expiry_date: string | null;
  /** @nullable */
  status: string | null;
  contract_files: RoomCheckoutRequestResponseDataContractsItemContractFilesItem[];
  created_by: string;
  updated_by: string;
  created_at: string;
  updated_at: string;
  /** @nullable */
  deleted_at: string | null;
};
