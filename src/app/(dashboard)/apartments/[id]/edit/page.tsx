"use client";

import { use } from "react";
import { ApartmentEditForm } from "./_components/ApartmentEditForm";

export default function ApartmentEditPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  return <ApartmentEditForm apartmentId={id} />;
}
