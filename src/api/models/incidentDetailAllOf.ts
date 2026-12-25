/* eslint-disable */
import type { IncidentDetailAllOfFilesItem } from './incidentDetailAllOfFilesItem';
import type { IncidentDetailAllOfEventsItem } from './incidentDetailAllOfEventsItem';

/**
 * @nullable
 */
export type IncidentDetailAllOf = {
  files: IncidentDetailAllOfFilesItem[];
  events: IncidentDetailAllOfEventsItem[];
} | null;
