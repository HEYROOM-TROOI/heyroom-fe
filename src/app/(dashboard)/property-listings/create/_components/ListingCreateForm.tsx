"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { useGetProperties } from "@/api/endpoints/property";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useCreateManagedPropertyListing } from "@/lib/api/property-listings";
import { toast } from "@/lib/utils/toast";
import { useAuthStore } from "@/lib/stores";

const initialForm = {
  property_id: "",
  title: "",
  description: "",
  available_from: "",
  seo_title: "",
  seo_description: "",
  contact_phone: "",
  contact_email: "",
  contact_zalo: "",
};

export function ListingCreateForm() {
  const router = useRouter();
  const user = useAuthStore((state) => state.user);
  const [form, setForm] = useState(() => ({
    ...initialForm,
    contact_phone: user?.phone ?? "",
    contact_email: user?.email ?? "",
  }));
  const propertiesQuery = useGetProperties({
    page: 1,
    pageSize: 100,
    status: "ACTIVE",
    sortField: "name",
    sortOrder: "asc",
  });
  const createListing = useCreateManagedPropertyListing();
  const properties = propertiesQuery.data?.data?.rows ?? [];

  async function save(status: "DRAFT" | "PUBLISHED") {
    if (!form.property_id || !form.title.trim()) {
      toast.error("Vui lòng chọn nơi cho thuê và nhập tiêu đề quảng bá.");
      return;
    }

    try {
      await createListing.mutateAsync({
        property_id: form.property_id,
        title: form.title.trim(),
        description: form.description.trim() || null,
        available_from: form.available_from || null,
        seo_title: form.seo_title.trim() || null,
        seo_description: form.seo_description.trim() || null,
        contact_phone: form.contact_phone.trim() || null,
        contact_email: form.contact_email.trim() || null,
        contact_zalo: form.contact_zalo.trim() || null,
        status,
      });
      toast.success(
        status === "PUBLISHED" ? "Địa điểm đã được công khai." : "Đã lưu bản nháp quảng bá.",
      );
      router.push("/property-listings");
    } catch (error) {
      toast.apiError(error, "Không thể tạo quảng bá.");
    }
  }

  return (
    <form
      className="flex flex-col gap-6"
      onSubmit={(event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        void save("DRAFT");
      }}
    >
      <Card>
        <CardHeader>
          <CardTitle>Thông tin quảng bá</CardTitle>
        </CardHeader>
        <CardContent className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <label className="block text-sm font-medium text-slate-700 sm:col-span-2">
            Nơi cho thuê <span className="text-rose-600">*</span>
            <select
              value={form.property_id}
              onChange={(event) =>
                setForm((current) => ({ ...current, property_id: event.target.value }))
              }
              required
              className="focus:border-primary mt-1.5 h-11 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm outline-none"
            >
              <option value="">Chọn nơi cho thuê</option>
              {properties.map((property) => (
                <option key={property.id} value={property.id}>
                  {property.name} — {property.city}
                </option>
              ))}
            </select>
          </label>
          <div className="sm:col-span-2">
            <Input
              label="Tiêu đề quảng bá *"
              placeholder="Ví dụ: Phòng trọ tiện nghi gần Đại học..."
              maxLength={255}
              required
              value={form.title}
              onChange={(event) =>
                setForm((current) => ({ ...current, title: event.target.value }))
              }
            />
          </div>
          <div className="sm:col-span-2">
            <Textarea
              label="Mô tả"
              placeholder="Mô tả không gian, tiện ích và điều kiện thuê..."
              rows={6}
              maxLength={5000}
              value={form.description}
              onChange={(event) =>
                setForm((current) => ({ ...current, description: event.target.value }))
              }
            />
          </div>
          <Input
            label="Có thể nhận khách từ"
            type="date"
            value={form.available_from}
            onChange={(event) =>
              setForm((current) => ({ ...current, available_from: event.target.value }))
            }
          />
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Liên hệ công khai</CardTitle>
        </CardHeader>
        <CardContent className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="rounded-lg border border-slate-200 bg-slate-50 px-4 py-3 sm:col-span-2">
            <p className="text-xs font-medium text-slate-500">Tên chủ nhà hiển thị trên tin</p>
            <p className="mt-1 font-semibold text-slate-900">
              {user?.fullName || "Chưa cập nhật tên tài khoản"}
            </p>
            {user && (
              <button
                type="button"
                className="mt-2 text-xs font-semibold text-[#123b70] hover:underline"
                onClick={() =>
                  setForm((current) => ({
                    ...current,
                    contact_phone: user.phone || "",
                    contact_email: user.email || "",
                  }))
                }
              >
                Điền liên hệ từ tài khoản
              </button>
            )}
          </div>
          <p className="text-sm text-slate-600 sm:col-span-2">
            Chỉ những thông tin bạn nhập tại đây mới xuất hiện trên tin. Có thể để trống nếu
            chỉ muốn nhận yêu cầu thuê qua HeyRoom.
          </p>
          <Input
            label="Số điện thoại"
            type="tel"
            maxLength={25}
            value={form.contact_phone}
            onChange={(event) =>
              setForm((current) => ({ ...current, contact_phone: event.target.value }))
            }
          />
          <Input
            label="Email"
            type="email"
            maxLength={255}
            value={form.contact_email}
            onChange={(event) =>
              setForm((current) => ({ ...current, contact_email: event.target.value }))
            }
          />
          <Input
            label="Số điện thoại / liên kết Zalo"
            maxLength={100}
            value={form.contact_zalo}
            onChange={(event) =>
              setForm((current) => ({ ...current, contact_zalo: event.target.value }))
            }
          />
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Thông tin tìm kiếm</CardTitle>
        </CardHeader>
        <CardContent className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Input
            label="Tiêu đề SEO"
            maxLength={255}
            value={form.seo_title}
            onChange={(event) =>
              setForm((current) => ({ ...current, seo_title: event.target.value }))
            }
          />
          <div className="sm:col-span-2">
            <Textarea
              label="Mô tả SEO"
              rows={3}
              maxLength={500}
              value={form.seo_description}
              onChange={(event) =>
                setForm((current) => ({ ...current, seo_description: event.target.value }))
              }
            />
          </div>
        </CardContent>
      </Card>

      <p className="rounded-lg border border-dashed border-slate-300 bg-slate-50 px-4 py-3 text-sm text-slate-600">
        Để công khai ngay, nơi cho thuê cần đang hoạt động, có tọa độ và có ít nhất một phòng
        trống. Bạn vẫn có thể lưu bản nháp để bổ sung sau.
      </p>
      <div className="flex flex-wrap justify-end gap-2">
        <Button
          type="button"
          variant="outline"
          onClick={() => router.push("/property-listings")}
        >
          Hủy
        </Button>
        <Button type="submit" variant="outline" loading={createListing.isPending}>
          Lưu bản nháp
        </Button>
        <Button
          type="button"
          loading={createListing.isPending}
          onClick={() => void save("PUBLISHED")}
        >
          Tạo và công khai
        </Button>
      </div>
    </form>
  );
}
