/* eslint-disable */

/**
 * @nullable
 */
export type AiGuideId = typeof AiGuideId[keyof typeof AiGuideId] | null;


// eslint-disable-next-line @typescript-eslint/no-redeclare
export const AiGuideId = {
  rent_room: 'rent_room',
  book_viewing: 'book_viewing',
  legal_info: 'legal_info',
  track_request: 'track_request',
  sign_contract: 'sign_contract',
  pay_move_in: 'pay_move_in',
  create_account: 'create_account',
  reset_password: 'reset_password',
  pay_bill: 'pay_bill',
  send_meter: 'send_meter',
  report_incident: 'report_incident',
  move_out: 'move_out',
  become_owner: 'become_owner',
  add_property: 'add_property',
  add_room: 'add_room',
  post_listing: 'post_listing',
  handle_request: 'handle_request',
  remind_payment: 'remind_payment',
} as const;
