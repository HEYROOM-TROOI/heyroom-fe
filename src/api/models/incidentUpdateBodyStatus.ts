/* eslint-disable */

export type IncidentUpdateBodyStatus = typeof IncidentUpdateBodyStatus[keyof typeof IncidentUpdateBodyStatus];


// eslint-disable-next-line @typescript-eslint/no-redeclare
export const IncidentUpdateBodyStatus = {
  new: 'new',
  assigned: 'assigned',
  in_progress: 'in_progress',
  pending_material: 'pending_material',
  completed: 'completed',
  cancelled: 'cancelled',
  on_hold: 'on_hold',
} as const;
