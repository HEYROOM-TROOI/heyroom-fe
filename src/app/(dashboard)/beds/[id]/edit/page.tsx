"use client";

import { use } from "react";
import { BedEditForm } from "./_components/BedEditForm";

export default function BedEditPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  return <BedEditForm bedId={id} />;
}
