/* eslint-disable */
import type { IncidentDetailAllOfEventsItemAction } from './incidentDetailAllOfEventsItemAction';
import type { IncidentDetailAllOfEventsItemActorSide } from './incidentDetailAllOfEventsItemActorSide';

export type IncidentDetailAllOfEventsItem = {
  id: string;
  action: IncidentDetailAllOfEventsItemAction;
  actor_side: IncidentDetailAllOfEventsItemActorSide;
  /** @nullable */
  note: string | null;
  created_at: string;
};
