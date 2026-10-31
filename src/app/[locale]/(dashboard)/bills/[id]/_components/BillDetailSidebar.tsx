"use client";

import { Link } from "@/i18n/navigation";
import { useTranslations } from "next-intl";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useFormat } from "@/lib/i18n/use-format";
import type { BillDetail } from "../_types";

interface Props {
  bill: BillDetail;
}

export function BillDetailSidebar({ bill }: Props) {
  const t = useTranslations("billing");
  const fmt = useFormat();
  return (
    <div className="flex flex-col gap-6">
      <Card>
        <CardHeader>
          <CardTitle>{t("legacyDetail.residentTitle")}</CardTitle>
        </CardHeader>
        <CardContent className="mt-4">
          <div className="flex flex-col gap-2">
            <Link
              href={`/tenants/${bill.tenant.id}`}
              className="text-sm font-semibold text-blue-600 hover:underline"
            >
              {bill.tenant.name}
            </Link>
            <p className="text-sm text-gray-600">{bill.tenant.phone}</p>
            <p className="text-sm text-gray-600">{bill.tenant.email}</p>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>{t("legacyDetail.summaryTitle")}</CardTitle>
        </CardHeader>
        <CardContent className="mt-4">
          <div className="flex flex-col gap-3">
            <div className="flex justify-between text-sm">
              <span className="text-gray-500">{t("legacyDetail.subtotal")}</span>
              <span>{fmt.vnd(bill.subtotal)}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-gray-500">{t("legacyDetail.discount")}</span>
              <span>{fmt.vnd(bill.discount)}</span>
            </div>
            <div className="flex justify-between border-t border-gray-200 pt-3 font-bold">
              <span>{t("legacyDetail.grandTotal")}</span>
              <span className="text-blue-600">{fmt.vnd(bill.total)}</span>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
