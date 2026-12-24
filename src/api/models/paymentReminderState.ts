/* eslint-disable */

export type PaymentReminderState = typeof PaymentReminderState[keyof typeof PaymentReminderState];


// eslint-disable-next-line @typescript-eslint/no-redeclare
export const PaymentReminderState = {
  REPORTED: 'REPORTED',
  OVERDUE: 'OVERDUE',
  DUE_TODAY: 'DUE_TODAY',
  UPCOMING: 'UPCOMING',
} as const;
