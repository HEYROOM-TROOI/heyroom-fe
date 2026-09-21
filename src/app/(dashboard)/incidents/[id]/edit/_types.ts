export interface IncidentEditFormProps {
  incidentId: string;
  mode?: "edit" | "view";
}

export interface IncidentFormData {
  title: string;
  description: string;
  status:
    | "new"
    | "assigned"
    | "in_progress"
    | "pending_material"
    | "completed"
    | "cancelled"
    | "on_hold";
  priority: "low" | "medium" | "high" | "urgent";
  type_id: string;
  reporter_id: string;
  technician_id?: string;
  room_id?: string;
  deadline?: string;
  // UI only fields for cascading dropdowns
  building_id?: string;
  apartment_id?: string;
}
