import { ArrowLeft } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";
import { ListingCreateForm } from "./_components/ListingCreateForm";

export default async function PropertyListingCreatePage() {
  const t = await getTranslations("properties.propertyListings");
  const tProperties = await getTranslations("properties.properties");
  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title={t("create.title")}
        description={t("create.description")}
        breadcrumbs={[
          { label: tProperties("list.title"), href: "/properties" },
          { label: t("page.title"), href: "/property-listings" },
          { label: t("create.breadcrumbNew") },
        ]}
        actions={
          <Link href="/property-listings">
            <Button variant="outline" leftIcon={<ArrowLeft className="size-4" />}>
              {t("create.back")}
            </Button>
          </Link>
        }
      />
      <ListingCreateForm />
    </div>
  );
}
