"use client";

import { use } from "react";
import { ListingEditor } from "./_components/ListingEditor";

export default function PropertyListingEditPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  return <ListingEditor listingId={id} />;
}
