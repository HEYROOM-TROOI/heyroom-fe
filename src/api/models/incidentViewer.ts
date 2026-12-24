/* eslint-disable */

export type IncidentViewer = typeof IncidentViewer[keyof typeof IncidentViewer];


// eslint-disable-next-line @typescript-eslint/no-redeclare
export const IncidentViewer = {
  owner: 'owner',
  tenant: 'tenant',
  staff: 'staff',
} as const;
