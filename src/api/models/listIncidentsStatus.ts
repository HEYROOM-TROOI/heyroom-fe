/* eslint-disable */
import { IncidentStatus } from './incidentStatus';

// eslint-disable-next-line @typescript-eslint/no-redeclare
export const ListIncidentsStatus = {...IncidentStatus,  OPEN: 'OPEN',
  DONE: 'DONE',
} as const