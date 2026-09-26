"use client";
import { use } from "react";
import { PropertyEditForm } from "./_components/PropertyEditForm";
export default function PropertyEditPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  return <PropertyEditForm propertyId={id} />;
}
