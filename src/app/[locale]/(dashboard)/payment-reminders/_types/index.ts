export type TargetType = "ALL" | "BUILDING" | "APARTMENT" | "ROOM" | "RESIDENT";

export type PolicyTargetEntry = {
  targetType: TargetType;
  targetId?: string | null;
};
