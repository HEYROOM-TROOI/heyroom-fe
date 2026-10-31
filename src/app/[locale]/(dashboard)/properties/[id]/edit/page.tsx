import { getTranslations } from "next-intl/server";
import { PropertyContextPageHeader } from "../_components/PropertyContextPageHeader";
import { PropertyEditForm } from "./_components/PropertyEditForm";

export default async function PropertyEditPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const t = await getTranslations("properties.properties");
  return (
    <div className="flex flex-col gap-6">
      <PropertyContextPageHeader
        propertyId={id}
        title={t("edit.title")}
        currentLabel={t("edit.currentLabel")}
      />
      <PropertyEditForm propertyId={id} />
    </div>
  );
}
