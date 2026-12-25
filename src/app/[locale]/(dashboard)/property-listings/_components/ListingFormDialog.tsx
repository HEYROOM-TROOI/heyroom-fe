"use client";

import { useState, type FormEvent } from "react";
import { useTranslations } from "next-intl";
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
import { SnippetPreview } from "@/components/seo/SnippetPreview";
import { CharCounter } from "@/components/seo/CharCounter";
import siteUrl from "@/lib/configs/site-url";
import { AmenityPicker } from "./AmenityPicker";

interface ListingFormDialogProps {
  open: boolean;
  listing: ManagedPropertyListing;
  onOpenChange: (open: boolean) => void;
}

export function ListingFormDialog({ open, listing, onOpenChange }: ListingFormDialogProps) {
  const t = useTranslations("properties.propertyListings");
  const tAmenities = useTranslations("amenities.picker");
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
    amenities: listing.amenities,
    show_utility_prices: listing.show_utility_prices,
  }));
  const updateListing = useUpdateManagedPropertyListing();
  const pending = updateListing.isPending;

  const isPublic = listing.status === "PUBLISHED";

  /** Without a status the listing stays as visible as it is; hiding has its own button in the list. */
  async function save(status?: "DRAFT" | "PUBLISHED") {
    if (!form.title.trim()) {
      toast.error(t("form.errorTitleRequired"));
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
      amenities: form.amenities,
      show_utility_prices: form.show_utility_prices,
      ...(status ? { status } : {}),
    };
    try {
      await updateListing.mutateAsync({ id: listing.id, data });
      toast.success(
        status === "PUBLISHED"
          ? t("form.publishedToast")
          : status === "DRAFT"
            ? t("form.draftToast")
            : t("form.savedToast"),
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
        title={t("dialog.title")}
        description={t("dialog.description")}
      >
        <form
          className="space-y-4"
          onSubmit={(event: FormEvent<HTMLFormElement>) => {
            event.preventDefault();
            void save(isPublic ? undefined : "DRAFT");
          }}
        >
          <div className="rounded-lg border border-slate-200 bg-slate-50 px-4 py-3">
            <p className="text-xs font-medium text-slate-500">{t("form.propertyLabel")}</p>
            <p className="mt-1 text-sm font-semibold text-slate-900">
              {listing.property_name}
            </p>
          </div>
          <Input
            label={t("form.titleLabel")}
            placeholder={t("form.titlePlaceholder")}
            value={form.title}
            maxLength={255}
            required
            onChange={(event) =>
              setForm((current) => ({ ...current, title: event.target.value }))
            }
          />
          <Textarea
            label={t("form.descriptionLabel")}
            placeholder={t("form.descriptionPlaceholder")}
            rows={5}
            maxLength={5000}
            value={form.description}
            onChange={(event) =>
              setForm((current) => ({ ...current, description: event.target.value }))
            }
          />
          <Input
            label={t("form.availableFromLabel")}
            type="date"
            value={form.available_from}
            onChange={(event) =>
              setForm((current) => ({ ...current, available_from: event.target.value }))
            }
          />
          <fieldset className="rounded-lg border border-slate-200 p-4">
            <legend className="px-1 text-sm font-semibold text-slate-800">
              {tAmenities("title")}
            </legend>
            <AmenityPicker
              amenities={form.amenities}
              onAmenitiesChange={(amenities) =>
                setForm((current) => ({ ...current, amenities }))
              }
              showUtilityPrices={form.show_utility_prices}
              onShowUtilityPricesChange={(show_utility_prices) =>
                setForm((current) => ({ ...current, show_utility_prices }))
              }
            />
          </fieldset>
          <fieldset className="space-y-4 rounded-lg border border-slate-200 p-4">
            <legend className="px-1 text-sm font-semibold text-slate-800">
              {t("form.contactTitle")}
            </legend>
            <div className="rounded-lg bg-slate-50 px-4 py-3">
              <p className="text-xs font-medium text-slate-500">{t("form.ownerNameLabel")}</p>
              <p className="mt-1 text-sm font-semibold text-slate-900">
                {listing.owner_name || user?.fullName || t("form.ownerNameMissing")}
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
                  {t("form.fillFromAccount")}
                </button>
              )}
            </div>
            <p className="text-xs leading-5 text-slate-500">{t("form.dialogContactNote")}</p>
            <Input
              label={t("form.phoneLabel")}
              type="tel"
              maxLength={25}
              value={form.contact_phone}
              onChange={(event) =>
                setForm((current) => ({ ...current, contact_phone: event.target.value }))
              }
            />
            <Input
              label={t("form.emailLabel")}
              type="email"
              maxLength={255}
              value={form.contact_email}
              onChange={(event) =>
                setForm((current) => ({ ...current, contact_email: event.target.value }))
              }
            />
            <Input
              label={t("form.zaloLabel")}
              maxLength={100}
              value={form.contact_zalo}
              onChange={(event) =>
                setForm((current) => ({ ...current, contact_zalo: event.target.value }))
              }
            />
          </fieldset>
          <details className="rounded-lg border border-slate-200 p-3">
            <summary className="cursor-pointer text-sm font-medium text-slate-700">
              {t("form.seoAdvancedTitle")}
            </summary>
            <div className="mt-4 space-y-4">
              <div>
                <Input
                  label={t("form.seoTitleLabel")}
                  maxLength={255}
                  value={form.seo_title}
                  onChange={(event) =>
                    setForm((current) => ({ ...current, seo_title: event.target.value }))
                  }
                />
                <CharCounter
                  length={form.seo_title.trim().length}
                  max={70}
                  min={50}
                  idealMax={60}
                  hint={t("form.seoTitleHint")}
                />
              </div>
              <div>
                <Textarea
                  label={t("form.seoDescriptionLabel")}
                  rows={3}
                  maxLength={500}
                  value={form.seo_description}
                  onChange={(event) =>
                    setForm((current) => ({ ...current, seo_description: event.target.value }))
                  }
                />
                <CharCounter
                  length={form.seo_description.trim().length}
                  max={160}
                  min={140}
                  idealMax={160}
                  hint={t("form.seoDescriptionHint")}
                />
              </div>
              <SnippetPreview
                url={`${siteUrl}/vi/find-room/listing/${listing.slug}`}
                title={form.seo_title || form.title}
                description={form.seo_description || form.description}
                indexable
              />
            </div>
          </details>
          <div className="flex flex-wrap justify-end gap-3 pt-2">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              {t("form.cancel")}
            </Button>
            {isPublic ? (
              <Button type="submit" loading={pending}>
                {t("form.saveChanges")}
              </Button>
            ) : (
              <>
                <Button type="submit" variant="outline" loading={pending}>
                  {t("form.saveDraft")}
                </Button>
                <Button type="button" loading={pending} onClick={() => void save("PUBLISHED")}>
                  {t("form.publish")}
                </Button>
              </>
            )}
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
