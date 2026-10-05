/* eslint-disable */
import type { BillAllOfElectricityUsage } from './billAllOfElectricityUsage';
import type { BillAllOfElectricityUnitPrice } from './billAllOfElectricityUnitPrice';
import type { BillAllOfElectricityAmount } from './billAllOfElectricityAmount';
import type { BillAllOfWaterUsage } from './billAllOfWaterUsage';
import type { BillAllOfWaterUnitPrice } from './billAllOfWaterUnitPrice';
import type { BillAllOfWaterAmount } from './billAllOfWaterAmount';
import type { BillAllOfServiceAmount } from './billAllOfServiceAmount';
import type { BillItem } from './billItem';
import type { BillAllOfPaymentsItem } from './billAllOfPaymentsItem';
import type { BillAllOfInvoice } from './billAllOfInvoice';
import type { BillAllOfBankTransfer } from './billAllOfBankTransfer';

/**
 * @nullable
 */
export type BillAllOf = {
  electricity_usage: BillAllOfElectricityUsage;
  electricity_unit_price: BillAllOfElectricityUnitPrice;
  electricity_amount: BillAllOfElectricityAmount;
  water_usage: BillAllOfWaterUsage;
  water_unit_price: BillAllOfWaterUnitPrice;
  water_amount: BillAllOfWaterAmount;
  service_amount: BillAllOfServiceAmount;
  /** @nullable */
  issued_at: string | null;
  /** @nullable */
  paid_at: string | null;
  /** @nullable */
  reviewed_at: string | null;
  items: BillItem[];
  payments: BillAllOfPaymentsItem[];
  /** @nullable */
  invoice: BillAllOfInvoice;
  /** @nullable */
  bank_transfer: BillAllOfBankTransfer;
} | null;
