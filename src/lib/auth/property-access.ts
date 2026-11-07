import type { Property } from "@/api/models/property";
import type { User } from "@/lib/types/user";

/** Mirrors PropertyService's owner-role + owner_id write boundary. */
export function canMutateProperty(
  user: Pick<User, "id" | "role" | "roles"> | null | undefined,
  property: Pick<Property, "owner_id"> | null | undefined,
): boolean {
  if (!user || !property || property.owner_id !== user.id) return false;

  const roles = user.roles?.length ? user.roles : [user.role];
  return roles.includes("owner");
}
