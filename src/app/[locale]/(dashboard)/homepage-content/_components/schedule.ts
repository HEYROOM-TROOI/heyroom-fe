export type ScheduleState = "OFF" | "SCHEDULED" | "ENDED" | "LIVE";

export function scheduleState(item: {
  is_active: boolean;
  starts_at: string | null;
  ends_at: string | null;
}): ScheduleState {
  const now = Date.now();
  if (!item.is_active) return "OFF";
  if (item.ends_at && Date.parse(item.ends_at) <= now) return "ENDED";
  if (item.starts_at && Date.parse(item.starts_at) > now) return "SCHEDULED";
  return "LIVE";
}
