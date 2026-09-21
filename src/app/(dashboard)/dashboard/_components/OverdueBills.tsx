import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { formatCurrency } from "@/lib/utils";
import type { OverdueBill } from "../_types";

interface Props {
  bills: OverdueBill[];
}

export function OverdueBills({ bills }: Props) {
  return (
    <Card>
      <CardHeader className="mb-4 flex flex-row items-center justify-between">
        <CardTitle>Hóa đơn quá hạn</CardTitle>
        <Link
          href="/bills?status=overdue"
          className="flex items-center gap-1 text-sm transition-colors hover:opacity-80"
          style={{ color: "var(--primary)" }}
        >
          Xem tất cả <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </CardHeader>
      <CardContent className="pt-0">
        <div className="flex flex-col divide-y divide-[var(--border-subtle)]">
          {bills.map((bill) => (
            <Link
              key={bill.id}
              href={`/bills/${bill.id}`}
              className="-mx-4 flex items-center justify-between gap-3 px-4 py-3 transition-colors hover:bg-[var(--surface-subtle)] sm:-mx-6 sm:px-6"
            >
              <div className="min-w-0 flex-1">
                <p className="text-sm font-medium" style={{ color: "var(--text-primary)" }}>
                  {bill.tenant}
                </p>
                <p className="mt-0.5 text-xs" style={{ color: "var(--text-muted)" }}>
                  Phong {bill.room}
                </p>
              </div>
              <div className="shrink-0 text-right">
                <p className="text-sm font-semibold" style={{ color: "var(--danger)" }}>
                  {formatCurrency(bill.amount)}
                </p>
                <p className="mt-0.5 text-xs" style={{ color: "var(--text-muted)" }}>
                  Quá {bill.daysPast} ngày
                </p>
              </div>
            </Link>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
