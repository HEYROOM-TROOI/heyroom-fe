/* eslint-disable */
import type { ContractRoomSummaryAreaM2 } from './contractRoomSummaryAreaM2';
import type { ContractRoomSummaryMonthlyRent } from './contractRoomSummaryMonthlyRent';

/**
 * @nullable
 */
export type ContractRoomSummary = {
  id: string;
  name: string;
  /** @nullable */
  floor: number | null;
  area_m2: ContractRoomSummaryAreaM2;
  capacity: number;
  monthly_rent: ContractRoomSummaryMonthlyRent;
  status: string;
} | null;
