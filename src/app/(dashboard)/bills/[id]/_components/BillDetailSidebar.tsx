import Link from "next/link";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { formatCurrency } from "@/lib/utils";
import type { BillDetail } from "../_types";

interface Props {
  bill: BillDetail;
}

export function BillDetailSidebar({ bill }: Props) {
  return (
    <div className="flex flex-col gap-6">
      <Card>
        <CardHeader>
          <CardTitle>Thông tin cư dân</CardTitle>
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
          <CardTitle>Tóm tắt thanh toán</CardTitle>
        </CardHeader>
        <CardContent className="mt-4">
          <div className="flex flex-col gap-3">
            <div className="flex justify-between text-sm">
              <span className="text-gray-500">Tạm tính</span>
              <span>{formatCurrency(bill.subtotal)}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-gray-500">Giảm giá</span>
              <span>{formatCurrency(bill.discount)}</span>
            </div>
            <div className="flex justify-between border-t border-gray-200 pt-3 font-bold">
              <span>Tổng phải thu</span>
              <span className="text-blue-600">{formatCurrency(bill.total)}</span>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
