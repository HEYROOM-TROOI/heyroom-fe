"use client";

import { useTranslations } from "next-intl";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useFormat } from "@/lib/i18n/use-format";
import type { BillDetail } from "../_types";
import type { BadgeVariant } from "@/components/ui/badge";

interface Props {
  bill: BillDetail;
  statusConfig: Record<string, { label: string; variant: BadgeVariant }>;
}

export function BillDetailMain({ bill, statusConfig }: Props) {
  const t = useTranslations("billing");
  const fmt = useFormat();
  const status = statusConfig[bill.status];

  return (
    <div className="flex flex-col gap-6">
      {/* Header */}
      <Card>
        <CardContent className="pt-5">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="text-xs text-gray-500">{t("legacyDetail.invoiceNo")}</p>
              <p className="font-mono text-lg font-bold text-gray-900">{bill.invoiceNumber}</p>
            </div>
            <Badge variant={status.variant} className="px-3 py-1 text-sm">
              {status.label}
            </Badge>
          </div>
          <div className="mt-4 grid grid-cols-2 gap-4 sm:grid-cols-4">
            <div>
              <p className="text-xs text-gray-500">{t("legacyDetail.period")}</p>
              <p className="text-sm font-medium">{bill.period}</p>
            </div>
            <div>
              <p className="text-xs text-gray-500">{t("legacyDetail.createdAt")}</p>
              <p className="text-sm font-medium">{fmt.date(bill.createdAt)}</p>
            </div>
            <div>
              <p className="text-xs text-gray-500">{t("legacyDetail.dueDate")}</p>
              <p className="text-sm font-medium text-red-600">{fmt.date(bill.dueDate)}</p>
            </div>
            <div>
              <p className="text-xs text-gray-500">{t("legacyDetail.location")}</p>
              <p className="text-sm font-medium">
                {bill.room} · {bill.building}
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Line items */}
      <Card>
        <CardHeader>
          <CardTitle>{t("legacyDetail.itemsTitle")}</CardTitle>
        </CardHeader>
        <CardContent className="mt-4">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-200 text-left text-xs text-gray-500 uppercase">
                <th className="pb-2 font-medium">{t("legacyDetail.colItem")}</th>
                <th className="pb-2 text-right font-medium">
                  {t("legacyDetail.colQuantity")}
                </th>
                <th className="pb-2 text-right font-medium">
                  {t("legacyDetail.colUnitPrice")}
                </th>
                <th className="pb-2 text-right font-medium">{t("legacyDetail.colAmount")}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {bill.items.map((item) => (
                <tr key={item.id}>
                  <td className="py-2.5 text-gray-900">{item.name}</td>
                  <td className="py-2.5 text-right text-gray-600">
                    {fmt.number(item.quantity)}
                  </td>
                  <td className="py-2.5 text-right text-gray-600">
                    {fmt.vnd(item.unitPrice)}
                  </td>
                  <td className="py-2.5 text-right font-medium">{fmt.vnd(item.total)}</td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr className="border-t border-gray-200">
                <td
                  colSpan={3}
                  className="pt-3 text-right text-sm font-semibold text-gray-700"
                >
                  {t("legacyDetail.total")}
                </td>
                <td className="pt-3 text-right text-lg font-bold text-blue-600">
                  {fmt.vnd(bill.total)}
                </td>
              </tr>
            </tfoot>
          </table>
        </CardContent>
      </Card>

      {/* Payment history */}
      <Card>
        <CardHeader>
          <CardTitle>{t("legacyDetail.historyTitle")}</CardTitle>
        </CardHeader>
        <CardContent className="mt-4">
          <div className="flex flex-col divide-y divide-gray-100">
            {bill.paymentHistory.map((h) => (
              <div key={h.id} className="flex items-center justify-between py-3 text-sm">
                <span className="text-gray-600">{h.note}</span>
                <span className="text-gray-500">{fmt.date(h.date)}</span>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
