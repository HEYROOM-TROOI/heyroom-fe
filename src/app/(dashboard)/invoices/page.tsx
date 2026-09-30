import Link from "next/link";
import { ArrowRight, FileText } from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";

export default function InvoicesPage() {
  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="Bảng kê và chứng từ"
        description="Chứng từ tiền thuê được quản lý cùng bảng kê gốc để giữ một lịch sử số dư và thanh toán nhất quán."
      />
      <section className="max-w-3xl rounded-2xl border bg-white p-6">
        <div className="flex items-start gap-4">
          <div className="rounded-xl bg-blue-50 p-3 text-blue-700">
            <FileText className="h-5 w-5" />
          </div>
          <div>
            <h2 className="font-semibold">Bảng kê tiền thuê nội bộ</h2>
            <p className="mt-2 text-sm leading-6 text-gray-600">
              HeyRoom hiện phát hành thông báo/bảng kê theo kỳ thuê. Tài liệu này ghi số tiền,
              khoản mục và hạn thanh toán; không phải hóa đơn điện tử thuế. Mỗi chứng từ mở từ
              bảng kê tương ứng để tránh tách đôi lịch sử.
            </p>
            <Link href="/bills" className="mt-4 inline-block">
              <Button rightIcon={<ArrowRight className="h-4 w-4" />}>Mở bảng kê</Button>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
