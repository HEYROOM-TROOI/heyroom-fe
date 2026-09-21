// ─── Interfaces ────────────────────────────────────────────────────────────────

export interface MultiBedSelectorProps {
  /** Selected bed IDs */
  value: string[];
  onChange: (bedIds: string[]) => void;
  className?: string;
  disabled?: boolean;
}

export interface LevelItem {
  id: string;
  name: string;
  code?: string | null;
}

export interface LocationCascadeValue {
  buildingId: string;
  apartmentId: string;
  roomId: string;
  bedId: string;
}

export interface LocationCascadeFilterProps {
  value: LocationCascadeValue;
  onChange: (value: LocationCascadeValue) => void;
  levels?: LocationLevel[];
  mode?: "all" | "select";
  showLabels?: boolean;
  required?: boolean;
  pageSize?: number;
  className?: string;
  selectClassName?: string;
  disabled?: boolean;
}

// ─── Types ─────────────────────────────────────────────────────────────────────

export type LocationLevel = "building" | "apartment" | "room" | "bed";

export type AptRow = LevelItem & { building_id: string };
export type RoomRow = LevelItem & { apartment_id: string };
export type BedRow = LevelItem & { room_id: string };
