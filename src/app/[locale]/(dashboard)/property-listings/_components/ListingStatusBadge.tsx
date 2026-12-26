import { useTranslations } from "next-intl";
import { Badge } from "@/components/ui/badge";
import type { ManagedPropertyListing } from "@/lib/api/property-listings";
import { cn } from "@/lib/utils";

/** Published is not the same as seen: without a room for rent, visitors do not get the listing. */
export function ListingStatusBadge({
  listing,
  className,
}: {
  listing: Pick<ManagedPropertyListing, "status" | "publicly_visible" | "removed_at">;
  className?: string;
}) {
  const t = useTranslations("properties.propertyListings.status");
  const tm = useTranslations("moderation");
  const style = cn("rounded-md px-2.5 py-1 text-xs font-semibold", className);
  if (listing.removed_at)
    return (
      <Badge variant="danger" className={style}>
        {tm("listing.removedBadge")}
      </Badge>
    );
  if (listing.status === "PUBLISHED")
    return (
      <Badge variant={listing.publicly_visible ? "success" : "warning"} className={style}>
        {t(listing.publicly_visible ? "PUBLISHED" : "noRoom")}
      </Badge>
    );
  return (
    <Badge variant={listing.status === "DRAFT" ? "warning" : "default"} className={style}>
      {t(listing.status)}
    </Badge>
  );
}
