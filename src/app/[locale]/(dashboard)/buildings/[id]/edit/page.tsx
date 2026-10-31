"use client";

import { use } from "react";
import { BuildingEditForm } from "./_components/BuildingEditForm";

export default function BuildingEditPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  return <BuildingEditForm buildingId={id} />;
}
