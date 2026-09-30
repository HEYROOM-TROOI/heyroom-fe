"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ArrowLeft, FilePlus2 } from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";
import { Select } from "@/components/ui/select";
import { toast } from "@/lib/utils/toast";
import {
  billingQueryKeys,
  generateBillingBills,
  getBillingProperties,
} from "@/lib/api/billing";

function currentPeriod(): string {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;
}

export function BillCreateForm() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const [propertyId, setPropertyId] = useState("");
  const [period, setPeriod] = useState(currentPeriod);
  const properties = useQuery({
    queryKey: ["/api/v1/properties", "billing"],
    queryFn: ({ signal }) => getBillingProperties(signal),
  });
  const options = useMemo(
    () =>
      (properties.data?.data?.rows ?? []).map((property) => ({
        value: property.id,
        label: property.name,
      })),
    [properties.data],
  );
  const generate = useMutation({
    mutationFn: () => generateBillingBills({ property_id: propertyId, period }),
    onSuccess: async (response) => {
      const result = response.data;
      toast.success(
        `Đã tạo ${result?.created ?? 0} bảng kê nháp; bỏ qua ${result?.skipped_existing ?? 0} bảng kê đã tồn tại.`,
      );
      await queryClient.invalidateQueries({ queryKey: billingQueryKeys.bills });
      router.push("/bills");
    },
    onError: (error) => toast.apiError(error, "Không thể tạo bảng kê cho kỳ đã chọn"),
  });

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="Tạo bảng kê theo kỳ"
        description="Tạo nháp từ hợp đồng đang hiệu lực, đơn giá và chỉ số công tơ đã duyệt. Chủ trọ phải rà soát trước khi phát hành."
        actions={
          <Link href="/bills">
            <Button variant="outline" leftIcon={<ArrowLeft />}>
              Quay lại
            </Button>
          </Link>
        }
      />
      <section className="max-w-2xl rounded-2xl border bg-white p-6">
        <div className="grid gap-5 sm:grid-cols-2">
          <Select
            label="Khu trọ"
            required
            options={options}
            value={propertyId}
            onValueChange={setPropertyId}
            placeholder={properties.isLoading ? "Đang tải khu trọ..." : "Chọn khu trọ"}
            disabled={properties.isLoading || options.length === 0}
          />
          <label className="flex flex-col gap-1.5 text-sm font-medium">
            Kỳ tính tiền
            <input
              type="month"
              value={period}
              onChange={(event) => setPeriod(event.target.value)}
              className="h-10 rounded-md border px-3"
            />
          </label>
        </div>
        <div className="mt-5 rounded-lg bg-amber-50 p-4 text-sm leading-6 text-amber-900">
          Hệ thống tạo một bản nháp cho từng hợp đồng đang ở trong kỳ. Thiếu chỉ số hoặc đơn
          giá sẽ được đánh dấu để bổ sung; yêu cầu chạy lại cùng kỳ không tạo trùng.
        </div>
        <div className="mt-6 flex justify-end">
          <Button
            leftIcon={<FilePlus2 />}
            loading={generate.isPending}
            disabled={!propertyId || !/^\d{4}-(0[1-9]|1[0-2])$/.test(period)}
            onClick={() => generate.mutate()}
          >
            Tạo bản nháp
          </Button>
        </div>
      </section>
    </div>
  );
}
