import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { ArrowLeft, Save } from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export async function IssueCreateForm() {
  const t = await getTranslations("operations");

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title={t("issues.create.title")}
        description={t("issues.create.description")}
        actions={
          <div className="flex gap-2">
            <Link href="/issues">
              <Button variant="outline" leftIcon={<ArrowLeft className="h-4 w-4" />}>
                {t("issues.create.cancel")}
              </Button>
            </Link>
            <Button leftIcon={<Save className="h-4 w-4" />}>
              {t("issues.create.submit")}
            </Button>
          </div>
        }
      />

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
        <div className="flex flex-col gap-6 xl:col-span-2">
          <Card>
            <CardHeader>
              <CardTitle>{t("issues.create.sectionInfo")}</CardTitle>
            </CardHeader>
            <CardContent className="mt-4">
              <div className="flex flex-col gap-4">
                <Input
                  label={t("issues.create.titleLabel")}
                  placeholder={t("issues.create.titlePlaceholder")}
                  required
                />
                <Textarea
                  label={t("issues.create.descriptionLabel")}
                  placeholder={t("issues.create.descriptionPlaceholder")}
                  rows={5}
                />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>{t("issues.create.sectionLocation")}</CardTitle>
            </CardHeader>
            <CardContent className="mt-4">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <Select
                  label={t("issues.create.buildingLabel")}
                  options={[
                    { value: "", label: t("issues.create.buildingPlaceholder") },
                    { value: "toa-a", label: "Tòa A" },
                    { value: "toa-b", label: "Tòa B" },
                  ]}
                />
                <Select
                  label={t("issues.create.apartmentLabel")}
                  options={[{ value: "", label: t("issues.create.apartmentPlaceholder") }]}
                />
                <Select
                  label={t("issues.create.roomLabel")}
                  options={[{ value: "", label: t("issues.create.roomPlaceholder") }]}
                />
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="flex flex-col gap-6">
          <Card>
            <CardHeader>
              <CardTitle>{t("issues.create.sectionClassification")}</CardTitle>
            </CardHeader>
            <CardContent className="mt-4">
              <div className="flex flex-col gap-4">
                <Select
                  label={t("issues.create.typeLabel")}
                  options={[
                    { value: "electrical", label: t("issues.category.electrical") },
                    { value: "plumbing", label: t("issues.category.plumbing") },
                    { value: "structural", label: t("issues.category.structural") },
                    { value: "appliance", label: t("issues.category.appliance") },
                    { value: "internet", label: t("issues.category.internetWifi") },
                    { value: "cleaning", label: t("issues.category.cleaning") },
                    { value: "security", label: t("issues.category.security") },
                    { value: "other", label: t("issues.category.other") },
                  ]}
                  required
                />
                <Select
                  label={t("issues.create.priorityLabel")}
                  options={[
                    { value: "low", label: t("issues.priorityFull.low") },
                    { value: "medium", label: t("issues.priorityFull.medium") },
                    { value: "high", label: t("issues.priorityFull.high") },
                    { value: "critical", label: t("issues.priorityFull.critical") },
                  ]}
                  required
                />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>{t("issues.create.sectionReporter")}</CardTitle>
            </CardHeader>
            <CardContent className="mt-4">
              <Select
                label={t("issues.create.residentLabel")}
                options={[
                  { value: "", label: t("issues.create.residentPlaceholder") },
                  { value: "1", label: "Nguyễn Văn An (A101)" },
                  { value: "2", label: "Trần Thị Bình (B205)" },
                ]}
              />
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>{t("issues.create.sectionAssignment")}</CardTitle>
            </CardHeader>
            <CardContent className="mt-4">
              <Select
                label={t("issues.create.technicianLabel")}
                options={[
                  { value: "", label: t("issues.create.technicianPlaceholder") },
                  { value: "t1", label: "Kỹ thuật Minh" },
                  { value: "t2", label: "Kỹ thuật Hùng" },
                ]}
              />
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
