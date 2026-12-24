/* eslint-disable */
import type { ListPaymentRemindersOverdue } from './listPaymentRemindersOverdue';

export type ListPaymentRemindersParams = {
/**
 * @pattern ^\d{1,6}$
 */
page?: string;
/**
 * @pattern ^\d{1,3}$
 */
pageSize?: string;
property_id?: string;
overdue?: ListPaymentRemindersOverdue;
};
