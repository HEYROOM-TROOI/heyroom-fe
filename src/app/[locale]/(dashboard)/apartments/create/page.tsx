import { getTranslations } from "next-intl/server";
import { ArrowLeft } from "lucide-react";
import { Link } from "@/i18n/navigation";
import { PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";
import { ApartmentCreateForm } from "./_components/ApartmentCreateForm";

export default async function ApartmentCreatePage() {
  const t = await getTranslations("rooms");
  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title={t("apartments.create.title")}
        description={t("apartments.create.description")}
        actions={
          <Link href="/apartments">
            <Button variant="outline" leftIcon={<ArrowLeft className="h-4 w-4" />}>
              {t("common.back")}
            </Button>
          </Link>
        }
      />
      <ApartmentCreateForm />
    </div>
  );
}
