"use client";
import { use } from "react";
import Link from "next/link";
import { ArrowLeft, Pencil, RotateCcw } from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui";
import { TenantProfileCard } from "./_components/TenantProfileCard";
import { TenantTabs } from "./_components/TenantTabs";
import { statusConfig } from "./_mockup";
import { useGetResidentById } from "@/api/endpoints/residents";
import type { ResidenceInfo } from "@/api/models/residenceInfo";
import type { TenantDetail } from "./_types";
import { useMemo, useState } from "react";
import { useAdminResetUserPassword } from "@/api/endpoints/users";
import { toast } from "@/lib/utils/toast";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
export default function TenantDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);

  const { data, isLoading } = useGetResidentById(id);
  const { mutate: resetPassword, isPending } = useAdminResetUserPassword();
  const [confirmOpen, setConfirmOpen] = useState(false);
  const handleResetPassword = (id: string) => {
    setConfirmOpen(false);
    resetPassword(
      { id: id },
      {
        onSuccess: () => {
          toast.success("Mật khẩu đã được reset thành công");
        },
        onError: (error: unknown) => {
          toast.apiError(error, "Có lỗi xảy ra");
        },
      },
    );
  };

  const tenant: TenantDetail | null = useMemo(() => {
    if (!data?.data) return null;

    const resident = data.data;
    const residences = (
      (resident as unknown as { residences?: ResidenceInfo[] }).residences || []
    )
      .filter((r): r is NonNullable<typeof r> => !!r)
      .map((residence) => ({ ...residence }) as ResidenceInfo);
    const residence = residences[0];

    return {
      id: resident.id,
      fullName: resident.full_name,
      email: resident.email || "",
      phone: resident.phone || "",
      nationalId: resident.id_card || "",
      dateOfBirth: resident.date_of_birth || "",
      status: resident.status as "active" | "inactive",
      checkInDate: residence?.move_in_at || resident.created_at,
      room: residence?.room_name || residence?.room_code || "-",
      building: residence?.building_name || residence?.building_code || "-",
      apartment: residence?.apartment_name || residence?.apartment_code || "-",
      bed: residence?.bed_name || residence?.bed_code || "-",
      residences,
      userId: resident.user_id || "",
      emergencyContact: {
        name: resident.emergency_contact_name || "",
        phone: resident.emergency_contact_phone || "",
        relationship: resident.emergency_contact_relationship || "",
      },
      roommates: [],
      contract: {
        number: "-",
        startDate: residence?.move_in_at || "",
        endDate: "-",
        deposit: 0,
        monthlyRent: 0,
      },
      documents:
        resident.documents?.map((doc) => ({
          id: doc.id,
          name: doc.document_type || "Document",
          type: doc.document_type || "unknown",
          uploadedAt: doc.created_at,
        })) || [],
      history: [],
    };
  }, [data]);

  if (isLoading) {
    return (
      <div className="relative py-12">
        <Spinner />
      </div>
    );
  }

  if (!tenant) {
    return (
      <div className="flex items-center justify-center py-12">
        <p className="text-red-500">Không tìm thấy cư dân</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title={tenant.fullName}
        description={`Hồ sơ cư dân`}
        actions={
          <div className="flex items-center gap-2">
            <Link href="/tenants">
              <Button variant="outline" leftIcon={<ArrowLeft className="h-4 w-4" />}>
                Quay lại
              </Button>
            </Link>
            <Button
              variant="outline"
              className="border-orange-500 text-orange-500"
              leftIcon={<RotateCcw className="h-4 w-4" />}
              onClick={() => setConfirmOpen(true)}
            >
              {isPending ? "Đang reset..." : "Reset password"}
            </Button>
            <Link href={`/tenants/${id}/edit`}>
              <Button leftIcon={<Pencil className="h-4 w-4" />}>Chỉnh sửa</Button>
            </Link>
          </div>
        }
      />

      <TenantProfileCard tenant={tenant} statusConfig={statusConfig} />
      <TenantTabs tenant={tenant} />
      <ConfirmDialog
        open={confirmOpen}
        onOpenChange={setConfirmOpen}
        variant="warning"
        title="Xác nhận reset mật khẩu"
        description="Bạn có chắc chắn muốn reset mật khẩu của cư dân này không?"
        confirmLabel="Reset"
        cancelLabel="Hủy"
        onConfirm={() => handleResetPassword(tenant.userId)}
      />
    </div>
  );
}
