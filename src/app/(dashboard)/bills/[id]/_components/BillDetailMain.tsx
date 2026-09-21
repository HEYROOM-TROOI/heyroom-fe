import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { formatDate, formatCurrency } from "@/lib/utils";
import type { BillDetail } from "../_types";
import type { BadgeVariant } from "@/components/ui/badge";

interface Props {
  bill: BillDetail;
  statusConfig: Record<string, { label: string; variant: BadgeVariant }>;
}

export function BillDetailMain({ bill, statusConfig }: Props) {
  const status = statusConfig[bill.status];

  return (
    <div className="flex flex-col gap-6">
      {/* Header */}
      <Card>
        <CardContent className="pt-5">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="text-xs text-gray-500">Số hóa đơn</p>
              <p className="font-mono text-lg font-bold text-gray-900">{bill.invoiceNumber}</p>
            </div>
            <Badge variant={status.variant} className="px-3 py-1 text-sm">
              {status.label}
            </Badge>
          </div>
          <div className="mt-4 grid grid-cols-2 gap-4 sm:grid-cols-4">
            <div>
              <p className="text-xs text-gray-500">Kỳ</p>
              <p className="text-sm font-medium">{bill.period}</p>
            </div>
            <div>
              <p className="text-xs text-gray-500">Ngày tạo</p>
              <p className="text-sm font-medium">{formatDate(bill.createdAt)}</p>
            </div>
            <div>
              <p className="text-xs text-gray-500">Hạn thanh toán</p>
              <p className="text-sm font-medium text-red-600">{formatDate(bill.dueDate)}</p>
            </div>
            <div>
              <p className="text-xs text-gray-500">Nơi ở</p>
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
          <CardTitle>Các khoản phí</CardTitle>
        </CardHeader>
        <CardContent className="mt-4">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-200 text-left text-xs text-gray-500 uppercase">
                <th className="pb-2 font-medium">Khoản</th>
                <th className="pb-2 text-right font-medium">SL</th>
                <th className="pb-2 text-right font-medium">Đơn giá</th>
                <th className="pb-2 text-right font-medium">Thành tiền</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {bill.items.map((item) => (
                <tr key={item.id}>
                  <td className="py-2.5 text-gray-900">{item.name}</td>
                  <td className="py-2.5 text-right text-gray-600">{item.quantity}</td>
                  <td className="py-2.5 text-right text-gray-600">
                    {formatCurrency(item.unitPrice)}
                  </td>
                  <td className="py-2.5 text-right font-medium">
                    {formatCurrency(item.total)}
                  </td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr className="border-t border-gray-200">
                <td
                  colSpan={3}
                  className="pt-3 text-right text-sm font-semibold text-gray-700"
                >
                  Tổng cộng
                </td>
                <td className="pt-3 text-right text-lg font-bold text-blue-600">
                  {formatCurrency(bill.total)}
                </td>
              </tr>
            </tfoot>
          </table>
        </CardContent>
      </Card>

      {/* Payment history */}
      <Card>
        <CardHeader>
          <CardTitle>Lịch sử thao tác</CardTitle>
        </CardHeader>
        <CardContent className="mt-4">
          <div className="flex flex-col divide-y divide-gray-100">
            {bill.paymentHistory.map((h) => (
              <div key={h.id} className="flex items-center justify-between py-3 text-sm">
                <span className="text-gray-600">{h.note}</span>
                <span className="text-gray-500">{formatDate(h.date)}</span>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
