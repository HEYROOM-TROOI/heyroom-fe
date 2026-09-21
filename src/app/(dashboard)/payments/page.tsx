"use client";

import { useState } from "react";
import { Search } from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { PaymentsTable } from "./_components/PaymentsTable";
import { mockPayments, methodLabel, methodOptions, statusOptions } from "./_mockup";

export default function PaymentsPage() {
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="Giao dịch thanh toán"
        description="Lịch sử tất cả giao dịch đã thực hiện"
      />

      <div className="flex flex-wrap gap-3">
        <Input
          placeholder="Tìm theo tên, mã GD..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          leftElement={<Search className="h-4 w-4" />}
          className="w-72"
        />
        <Select options={methodOptions} className="w-44" />
        <Select options={statusOptions} className="w-44" />
        <Input type="date" className="w-40" />
      </div>

      <div className="rounded-lg border border-gray-200 bg-white">
        <PaymentsTable
          payments={mockPayments}
          methodLabel={methodLabel}
          page={page}
          onPageChange={setPage}
        />
      </div>
    </div>
  );
}
