"use client";

import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  useUpdateManagedPropertyListing,
  type ManagedPropertyListing,
} from "@/lib/api/property-listings";
import { toast } from "@/lib/utils/toast";
import { useAuthStore } from "@/lib/stores";

interface ListingFormDialogProps {
  open: boolean;
  listing: ManagedPropertyListing;
  onOpenChange: (open: boolean) => void;
}

export function ListingFormDialog({ open, listing, onOpenChange }: ListingFormDialogProps) {
  const user = useAuthStore((state) => state.user);
  const [form, setForm] = useState(() => ({
    title: listing.title,
    description: listing.description ?? "",
    available_from: listing.available_from ?? "",
    seo_title: listing.seo_title ?? "",
    seo_description: listing.seo_description ?? "",
    contact_phone: listing.contact_phone ?? user?.phone ?? "",
    contact_email: listing.contact_email ?? user?.email ?? "",
    contact_zalo: listing.contact_zalo ?? "",
  }));
  const updateListing = useUpdateManagedPropertyListing();
  const pending = updateListing.isPending;

  async function save(status: "DRAFT" | "PUBLISHED") {
    if (!form.title.trim()) {
      toast.error("Vui lòng nhập tiêu đề quảng bá.");
      return;
    }
    const data = {
      title: form.title.trim(),
      description: form.description.trim() || null,
      available_from: form.available_from || null,
      seo_title: form.seo_title.trim() || null,
      seo_description: form.seo_description.trim() || null,
      contact_phone: form.contact_phone.trim() || null,
      contact_email: form.contact_email.trim() || null,
      contact_zalo: form.contact_zalo.trim() || null,
      status,
    };
    try {
      await updateListing.mutateAsync({ id: listing.id, data });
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
        className="max-h-[90vh] overflow-y-auto sm:max-w-2xl"
        title="Chỉnh sửa quảng bá"
        description="Chuẩn bị nội dung khách thuê sẽ thấy trên trang tìm phòng."
      >
        <form
          className="space-y-4"
          onSubmit={(event: FormEvent<HTMLFormElement>) => {
            event.preventDefault();
            void save("DRAFT");
          }}
        >
          <div className="rounded-lg border border-slate-200 bg-slate-50 px-4 py-3">
            <p className="text-xs font-medium text-slate-500">Nơi cho thuê</p>
            <p className="mt-1 text-sm font-semibold text-slate-900">
              {listing.property_name}
            </p>
          </div>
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
          <fieldset className="space-y-4 rounded-lg border border-slate-200 p-4">
            <legend className="px-1 text-sm font-semibold text-slate-800">
              Liên hệ công khai
            </legend>
            <div className="rounded-lg bg-slate-50 px-4 py-3">
              <p className="text-xs font-medium text-slate-500">
                Tên chủ nhà hiển thị trên tin
              </p>
              <p className="mt-1 text-sm font-semibold text-slate-900">
                {listing.owner_name || user?.fullName || "Chưa cập nhật tên tài khoản"}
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
            <p className="text-xs leading-5 text-slate-500">
              Để trống các kênh bạn không muốn hiển thị trên tin.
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
          </fieldset>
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
