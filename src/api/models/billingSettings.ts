/* eslint-disable */
import type { BillingSettingsElectricityUnitPrice } from './billingSettingsElectricityUnitPrice';
import type { BillingSettingsWaterUnitPrice } from './billingSettingsWaterUnitPrice';
import type { BillingSettingsServiceAmount } from './billingSettingsServiceAmount';

/**
 * @nullable
 */
export type BillingSettings = {
  property_id: string;
  electricity_unit_price: BillingSettingsElectricityUnitPrice;
  water_unit_price: BillingSettingsWaterUnitPrice;
  service_amount: BillingSettingsServiceAmount;
  due_day: number;
  /** @nullable */
  bank_bin: string | null;
  /** @nullable */
  bank_account_number: string | null;
  /** @nullable */
  bank_account_name: string | null;
} | null;
