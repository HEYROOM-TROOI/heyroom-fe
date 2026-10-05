/* eslint-disable */
import type { AdminDashboardDataFinanceCurrency } from './adminDashboardDataFinanceCurrency';
import type { AdminDashboardDataFinanceDefinition } from './adminDashboardDataFinanceDefinition';
import type { AdminDashboardDataFinanceTrendItem } from './adminDashboardDataFinanceTrendItem';

export type AdminDashboardDataFinance = {
  currency: AdminDashboardDataFinanceCurrency;
  definition: AdminDashboardDataFinanceDefinition;
  issued_period: string;
  collected_period: string;
  outstanding_period: string;
  outstanding_total: string;
  overdue_total: string;
  unpaid_bills: number;
  pending_payment_reports: number;
  trend: AdminDashboardDataFinanceTrendItem[];
};
