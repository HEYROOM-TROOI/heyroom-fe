import { Link } from "@/i18n/navigation";
import { getTranslations } from "next-intl/server";
import { ArrowRight, FileText } from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";

export default async function InvoicesPage() {
  const t = await getTranslations("billing");
  return (
    <div className="flex flex-col gap-6">
      <PageHeader title={t("invoices.title")} description={t("invoices.description")} />
      <section className="max-w-3xl rounded-2xl border bg-white p-6">
        <div className="flex items-start gap-4">
          <div className="rounded-xl bg-blue-50 p-3 text-blue-700">
            <FileText className="h-5 w-5" />
          </div>
          <div>
            <h2 className="font-semibold">{t("invoices.cardTitle")}</h2>
            <p className="mt-2 text-sm leading-6 text-gray-600">{t("invoices.cardBody")}</p>
            <Link href="/bills" className="mt-4 inline-block">
              <Button rightIcon={<ArrowRight className="h-4 w-4" />}>
                {t("invoices.openBills")}
              </Button>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
