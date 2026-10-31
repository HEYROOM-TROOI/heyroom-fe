/* eslint-disable */

export type TenantDashboardDataContractsItem = {
  id: string;
  contract_number: string;
  property_id: string;
  property_name: string;
  /** @nullable */
  building_name: string | null;
  room_id: string;
  room_name: string;
  start_date: string;
  /** @nullable */
  end_date: string | null;
  status: string;
};
