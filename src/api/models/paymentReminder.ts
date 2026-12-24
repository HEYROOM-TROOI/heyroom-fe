/* eslint-disable */
import type { PaymentReminderState } from './paymentReminderState';

export interface PaymentReminder {
  bill_id: string;
  bill_code: string;
  period: string;
  property_id: string;
  property_name: string;
  room_id: string;
  room_name: string;
  resident_name: string;
  /** @nullable */
  resident_phone: string | null;
  has_account: boolean;
  due_date: string;
  days_overdue: number;
  remaining_amount: number;
  pending_amount: number;
  state: PaymentReminderState;
  reminders_sent: number;
  /** @nullable */
  last_reminder_at: string | null;
  /** @nullable */
  next_manual_at: string | null;
  can_remind: boolean;
}
