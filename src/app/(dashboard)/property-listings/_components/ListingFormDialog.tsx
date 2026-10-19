"use client";

import { useState, type FormEvent } from "react";
import { useGetProperties } from "@/api/endpoints/property";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  useCreateManagedPropertyListing,
  useUpdateManagedPropertyListing,
  type ManagedPropertyListing,
} from "@/lib/api/property-listings";
import { toast } from "@/lib/utils/toast";

interface ListingFormDialogProps {
  open: boolean;
  listing?: ManagedPropertyListing | null;
  onOpenChange: (open: boolean) => void;
}

const emptyForm = {
  property_id: "",
  title: "",
  description: "",
  available_from: "",
  seo_title: "",
  seo_description: "",
};

export function ListingFormDialog({ open, listing, onOpenChange }: ListingFormDialogProps) {
  const [form, setForm] = useState(() =>
    listing
      ? {
          property_id: listing.property_id,
          title: listing.title,
          description: listing.description ?? "",
          available_from: listing.available_from ?? "",
          seo_title: listing.seo_title ?? "",
          seo_description: listing.seo_description ?? "",
        }
      : emptyForm,
  );
  const propertiesQuery = useGetProperties({ page: 1, pageSize: 100, status: "ACTIVE" });
  const createListing = useCreateManagedPropertyListing();
  const updateListing = useUpdateManagedPropertyListing();
  const properties = propertiesQuery.data?.data?.rows ?? [];
  const pending = createListing.isPending || updateListing.isPending;

  async function save(status: "DRAFT" | "PUBLISHED") {
    if (!form.property_id || !form.title.trim()) {
      toast.error("Vui lòng chọn nơi cho thuê và nhập tiêu đề.");
      return;
    }
    const data = {
      title: form.title.trim(),
      description: form.description.trim() || null,
      available_from: form.available_from || null,
      seo_title: form.seo_title.trim() || null,
      seo_description: form.seo_description.trim() || null,
      status,
    };
    try {
      if (listing) {
        await updateListing.mutateAsync({ id: listing.id, data });
      } else {
        await createListing.mutateAsync({ ...data, property_id: form.property_id });
      }
      toast.success(
        status === "PUBLISHED" ? "Địa điểm đã được công khai." : "Đã lưu bản nháp quảng bá.",
      );
      onOpenChange(false);
    } catch (error) {
      toast.apiError(error, "Không thể lưu quảng bá. Hãy kiểm tra thông tin rồi thử lại.");
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        title={listing ? "Chỉnh sửa quảng bá" : "Tạo quảng bá địa điểm"}
        description="Chuẩn bị nội dung khách thuê sẽ thấy trên trang tìm phòng."
      >
        <form
          className="space-y-4"
          onSubmit={(event: FormEvent<HTMLFormElement>) => {
            event.preventDefault();
            void save("DRAFT");
          }}
        >
          <label className="block text-sm font-medium text-slate-700">
            Nơi cho thuê <span className="text-rose-600">*</span>
            <select
              value={form.property_id}
              onChange={(event) =>
                setForm((current) => ({ ...current, property_id: event.target.value }))
              }
              disabled={Boolean(listing)}
              required
              className="focus:border-primary mt-1.5 h-11 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm outline-none disabled:bg-slate-100"
            >
              <option value="">Chọn nơi cho thuê</option>
              {properties.map((property) => (
                <option key={property.id} value={property.id}>
                  {property.name} — {property.city}
                </option>
              ))}
            </select>
          </label>
          <Input
            label="Tiêu đề quảng bá *"
            placeholder="Ví dụ: Phòng trọ tiện nghi gần Đại học..."
            value={form.title}
            maxLength={255}
            required
            onChange={(event) =>
              setForm((current) => ({ ...current, title: event.target.value }))
            }
          />
          <Textarea
            label="Mô tả"
            placeholder="Mô tả không gian, tiện ích và điều kiện thuê..."
            rows={5}
            maxLength={5000}
            value={form.description}
            onChange={(event) =>
              setForm((current) => ({ ...current, description: event.target.value }))
            }
          />
          <Input
            label="Có thể nhận khách từ"
            type="date"
            value={form.available_from}
            onChange={(event) =>
              setForm((current) => ({ ...current, available_from: event.target.value }))
            }
          />
          <details className="rounded-lg border border-slate-200 p-3">
            <summary className="cursor-pointer text-sm font-medium text-slate-700">
              Thông tin tìm kiếm nâng cao
            </summary>
            <div className="mt-4 space-y-4">
              <Input
                label="Tiêu đề SEO"
                maxLength={255}
                value={form.seo_title}
                onChange={(event) =>
                  setForm((current) => ({ ...current, seo_title: event.target.value }))
                }
              />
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
          </details>
          <div className="flex flex-wrap justify-end gap-3 pt-2">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Hủy
            </Button>
            <Button type="submit" variant="outline" loading={pending}>
              Lưu bản nháp
            </Button>
            <Button type="button" loading={pending} onClick={() => void save("PUBLISHED")}>
              Công khai
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
