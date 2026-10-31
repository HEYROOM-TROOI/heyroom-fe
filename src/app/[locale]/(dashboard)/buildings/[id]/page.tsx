import { getTranslations } from "next-intl/server";
import { PageHeader } from "@/components/layout/page-header";
import { BuildingEditForm } from "./edit/_components/BuildingEditForm";

export default async function BuildingDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const t = await getTranslations("properties.buildings");

  return (
    <div className="flex flex-col gap-6">
      <PageHeader title={t("detail.title")} description={t("detail.idDescription", { id })} />
      <BuildingEditForm buildingId={id} mode="view" />
    </div>
  );
}
