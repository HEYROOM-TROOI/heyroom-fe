"use client";

import { use } from "react";
import { TenantEditForm } from "./_components/TenantEditForm";

export default function TenantEditPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  return <TenantEditForm id={id} />;
}
