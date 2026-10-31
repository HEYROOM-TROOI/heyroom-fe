import { ArrowLeft } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";
import { RentalSetupForm } from "./_components/RentalSetupForm";

export default async function PropertyCreatePage() {
  const t = await getTranslations("properties.properties");
  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title={t("create.title")}
        description={t("create.description")}
        breadcrumbs={[
          { label: t("list.title"), href: "/properties" },
          { label: t("create.title") },
        ]}
        actions={
          <Link href="/properties">
            <Button variant="outline" leftIcon={<ArrowLeft className="h-4 w-4" />}>
              {t("common.back")}
            </Button>
          </Link>
        }
      />
      <RentalSetupForm />
    </div>
  );
}
