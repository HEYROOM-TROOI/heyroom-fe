import Link from "next/link";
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
import { formatCurrency, formatDate } from "@/lib/utils";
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
  if (isLoading)
    return (
      <div className="flex flex-col gap-4 p-5">
        {Array.from({ length: 5 }, (_, i) => (
          <div key={i} className="h-10 animate-pulse rounded bg-gray-100" />
        ))}
      </div>
    );
  if (payments.length === 0) return <EmptyState title="Chưa có giao dịch thanh toán" />;
  return (
    <>
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Mã giao dịch</TableHead>
            <TableHead>Người thuê</TableHead>
            <TableHead>Bảng kê</TableHead>
            <TableHead>Phương thức</TableHead>
            <TableHead>Số tiền</TableHead>
            <TableHead>Trạng thái</TableHead>
            <TableHead>Thời điểm</TableHead>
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
              <TableCell>
                {payment.method === "BANK_TRANSFER"
                  ? "Chuyển khoản"
                  : payment.method === "CASH"
                    ? "Tiền mặt"
                    : "Khác"}
              </TableCell>
              <TableCell className="font-semibold">
                {formatCurrency(billingNumber(payment.amount))}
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
                    ? "Đã xác nhận"
                    : payment.status === "PENDING"
                      ? "Chờ xác nhận"
                      : payment.status === "PARTIAL"
                        ? "Một phần (dữ liệu cũ)"
                        : payment.status === "REFUNDED"
                          ? "Hoàn tiền"
                          : payment.status}
                </Badge>
              </TableCell>
              <TableCell>
                {formatDate(payment.confirmed_at ?? payment.paid_at ?? payment.created_at)}
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
      <Pagination meta={meta} onPageChange={onPageChange} />
    </>
  );
}
