"use client";

import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { useGetPropertyById } from "@/api/endpoints/property";
import { PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";

export function PropertyContextPageHeader({
  propertyId,
  title,
  currentLabel,
  description,
}: {
  propertyId: string;
  title: string;
  currentLabel: string;
  description?: string;
}) {
  const propertyQuery = useGetPropertyById(propertyId);
  const propertyName = propertyQuery.data?.data?.name ?? "Nơi cho thuê";

  return (
    <PageHeader
      title={title}
      description={description}
      breadcrumbs={[
        { label: "Tài sản cho thuê", href: "/properties" },
        { label: propertyName, href: `/properties/${propertyId}` },
        { label: currentLabel },
      ]}
      actions={
        <Link href={`/properties/${propertyId}`}>
          <Button variant="outline" leftIcon={<ArrowLeft className="size-4" />}>
            Về {propertyName}
          </Button>
        </Link>
      }
    />
  );
}
