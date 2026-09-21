"use client";

import { use } from "react";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";
import { IncidentEditForm } from "./_components/IncidentEditForm";
import { IncidentFiles } from "../_components/IncidentFiles";

export default function IncidentEditPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="Chỉnh sửa sự cố"
        description={`ID: ${id}`}
        actions={
          <Link href={`/incidents/${id}`}>
            <Button variant="outline" leftIcon={<ArrowLeft className="h-4 w-4" />}>
              Quay lại
            </Button>
          </Link>
        }
      />

      <div className="grid gap-6 lg:grid-cols-[2fr_1fr]">
        <div>
          <IncidentEditForm incidentId={id} mode="edit" />
        </div>
        <div>
          <IncidentFiles incidentId={id} />
        </div>
      </div>
    </div>
  );
}
