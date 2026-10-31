"use client";

import { Link } from "@/i18n/navigation";
import { ArrowLeft, Save } from "lucide-react";
import { useTranslations } from "next-intl";
import { PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export function AccountCreateForm() {
  const t = useTranslations("dashboard");
  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title={t("accounts.createTitle")}
        description={t("accounts.createDescription")}
        actions={
          <div className="flex gap-2">
            <Link href="/accounts">
              <Button variant="outline" leftIcon={<ArrowLeft className="h-4 w-4" />}>
                {t("accounts.cancel")}
              </Button>
            </Link>
            <Button leftIcon={<Save className="h-4 w-4" />}>
              {t("accounts.createAction")}
            </Button>
          </div>
        }
      />

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>{t("accounts.personalInfoTitle")}</CardTitle>
          </CardHeader>
          <CardContent className="mt-4">
            <div className="flex flex-col gap-4">
              <Input
                label={t("accounts.fullNameLabel")}
                placeholder={t("accounts.fullNamePlaceholder")}
                required
              />
              <Input
                label={t("accounts.emailLabel")}
                type="email"
                placeholder={t("accounts.emailPlaceholder")}
                required
              />
              <Input
                label={t("accounts.phoneLabel")}
                placeholder={t("accounts.phonePlaceholder")}
              />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>{t("accounts.accessTitle")}</CardTitle>
          </CardHeader>
          <CardContent className="mt-4">
            <div className="flex flex-col gap-4">
              <Select
                label={t("accounts.roleLabel")}
                options={[
                  { value: "admin", label: t("accounts.roleAdmin") },
                  { value: "staff", label: t("accounts.roleStaff") },
                  { value: "technical", label: t("accounts.roleTechnical") },
                  { value: "finance", label: t("accounts.roleFinance") },
                ]}
                required
              />
              <Input
                label={t("accounts.tempPasswordLabel")}
                type="password"
                placeholder={t("accounts.tempPasswordPlaceholder")}
                required
              />
              <Input
                label={t("accounts.confirmPasswordLabel")}
                type="password"
                placeholder={t("accounts.confirmPasswordPlaceholder")}
                required
              />
              <div className="flex items-center gap-2">
                <input
                  type="checkbox"
                  id="force-change"
                  defaultChecked
                  className="h-4 w-4 rounded"
                />
                <label htmlFor="force-change" className="text-sm text-gray-700">
                  {t("accounts.forceChangeLabel")}
                </label>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
