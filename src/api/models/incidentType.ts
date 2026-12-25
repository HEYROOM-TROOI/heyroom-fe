/* eslint-disable */

export interface IncidentType {
  id: string;
  name: string;
  /** @nullable */
  description: string | null;
  property_id: string;
  /** @nullable */
  property_name: string | null;
  incident_count: number;
  can_edit: boolean;
}
