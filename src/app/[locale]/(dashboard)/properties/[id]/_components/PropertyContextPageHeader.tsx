"use client";

import { ArrowLeft } from "lucide-react";
import { useTranslations } from "next-intl";
import { useGetPropertyById } from "@/api/endpoints/property";
import { Link } from "@/i18n/navigation";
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
  const t = useTranslations("properties.properties");
  const propertyQuery = useGetPropertyById(propertyId);
  const propertyName = propertyQuery.data?.data?.name ?? t("list.propertyFallback");

  return (
    <PageHeader
      title={title}
      description={description}
      breadcrumbs={[
        { label: t("list.title"), href: "/properties" },
        { label: propertyName, href: `/properties/${propertyId}` },
        { label: currentLabel },
      ]}
      actions={
        <Link href={`/properties/${propertyId}`}>
          <Button variant="outline" leftIcon={<ArrowLeft className="size-4" />}>
            {t("common.backToProperty", { name: propertyName })}
          </Button>
        </Link>
      }
    />
  );
}
