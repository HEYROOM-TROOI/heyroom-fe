import { ArrowLeft } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";
import { BuildingCreateForm } from "./_components/BuildingCreateForm";

export default async function BuildingCreatePage() {
  const t = await getTranslations("properties.buildings");
  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title={t("create.title")}
        description={t("create.description")}
        actions={
          <Link href="/buildings">
            <Button variant="outline" leftIcon={<ArrowLeft className="h-4 w-4" />}>
              {t("create.back")}
            </Button>
          </Link>
        }
      />
      <BuildingCreateForm />
    </div>
  );
}
