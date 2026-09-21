"use client";

import { use } from "react";
import { BillEditForm } from "./_components/BillEditForm";

export default function BillEditPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  return <BillEditForm billId={id} />;
}
