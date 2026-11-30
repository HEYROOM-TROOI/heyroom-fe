/* eslint-disable */
import type { OwnerDashboardDataFinanceCurrency } from './ownerDashboardDataFinanceCurrency';
import type { OwnerDashboardDataFinanceDefinition } from './ownerDashboardDataFinanceDefinition';
import type { OwnerDashboardDataFinanceTrendItem } from './ownerDashboardDataFinanceTrendItem';
import type { OwnerDashboardDataFinanceAgingItem } from './ownerDashboardDataFinanceAgingItem';

export type OwnerDashboardDataFinance = {
  currency: OwnerDashboardDataFinanceCurrency;
  definition: OwnerDashboardDataFinanceDefinition;
  issued_period: string;
  collected_period: string;
  outstanding_period: string;
  outstanding_total: string;
  overdue_total: string;
  unpaid_bills: number;
  pending_payment_reports: number;
  trend: OwnerDashboardDataFinanceTrendItem[];
  aging: OwnerDashboardDataFinanceAgingItem[];
};
