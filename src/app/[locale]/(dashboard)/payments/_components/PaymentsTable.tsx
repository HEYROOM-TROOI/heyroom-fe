"use client";

import { Link } from "@/i18n/navigation";
import { useTranslations } from "next-intl";
import { Badge } from "@/components/ui/badge";
import { EmptyState } from "@/components/ui/empty-state";
import { Pagination } from "@/components/ui/pagination";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { useFormat } from "@/lib/i18n/use-format";
import { billingNumber, type PaymentListItem } from "@/lib/api/billing";
import type { PaginationMeta } from "@/lib/types";

interface Props {
  payments: PaymentListItem[];
  page: number;
  onPageChange: (page: number) => void;
  meta: PaginationMeta;
  isLoading: boolean;
}

export function PaymentsTable({ payments, page, onPageChange, meta, isLoading }: Props) {
  const t = useTranslations("billing");
  const fmt = useFormat();
  if (isLoading)
    return (
      <div className="flex flex-col gap-4 p-5">
        {Array.from({ length: 5 }, (_, i) => (
          <div key={i} className="h-10 animate-pulse rounded bg-gray-100" />
        ))}
      </div>
    );
  if (payments.length === 0) return <EmptyState title={t("payments.empty")} />;
  return (
    <>
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>{t("payments.colTx")}</TableHead>
            <TableHead>{t("payments.colResident")}</TableHead>
            <TableHead>{t("payments.colBill")}</TableHead>
            <TableHead>{t("payments.colMethod")}</TableHead>
            <TableHead>{t("payments.colAmount")}</TableHead>
            <TableHead>{t("payments.colStatus")}</TableHead>
            <TableHead>{t("payments.colTime")}</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {payments.map((payment) => (
            <TableRow key={payment.id}>
              <TableCell className="font-mono text-xs">{payment.id.slice(0, 12)}</TableCell>
              <TableCell>
                <p className="font-medium">{payment.resident_name}</p>
                <p className="text-xs text-gray-500">
                  {payment.property_name} · {payment.room_name}
                </p>
              </TableCell>
              <TableCell>
                <Link
                  className="font-mono text-xs text-blue-700 hover:underline"
                  href={`/bills/${payment.bill_id}`}
                >
                  {payment.bill_code}
                </Link>
              </TableCell>
              <TableCell>{t(`paymentMethod.${payment.method}`)}</TableCell>
              <TableCell className="font-semibold">
                {fmt.vnd(billingNumber(payment.amount))}
              </TableCell>
              <TableCell>
                <Badge
                  variant={
                    payment.status === "CONFIRMED"
                      ? "success"
                      : payment.status === "PENDING"
                        ? "warning"
                        : payment.status === "FAILED" || payment.status === "REFUNDED"
                          ? "danger"
                          : "secondary"
                  }
                >
                  {payment.status === "CONFIRMED"
                    ? t("paymentStatus.CONFIRMED")
                    : payment.status === "PENDING"
                      ? t("paymentStatus.PENDING")
                      : payment.status === "PARTIAL"
                        ? t("paymentStatus.PARTIAL")
                        : payment.status === "REFUNDED"
                          ? t("payments.badgeRefunded")
                          : payment.status}
                </Badge>
              </TableCell>
              <TableCell>
                {fmt.date(payment.confirmed_at ?? payment.paid_at ?? payment.created_at)}
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
      <Pagination meta={meta} onPageChange={onPageChange} />
    </>
  );
}
