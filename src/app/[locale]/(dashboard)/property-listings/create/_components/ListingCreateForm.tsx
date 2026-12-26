"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "@/i18n/navigation";
import { useTranslations } from "next-intl";
import { useGetProperties } from "@/api/endpoints/property";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useCreateManagedPropertyListing } from "@/lib/api/property-listings";
import { toast } from "@/lib/utils/toast";
import { useAuthStore } from "@/lib/stores";
import { SnippetPreview } from "@/components/seo/SnippetPreview";
import { CharCounter } from "@/components/seo/CharCounter";
import siteUrl from "@/lib/configs/site-url";
import type { ListingAmenity } from "@/lib/listing-amenities";
import { AmenityPicker } from "../../_components/AmenityPicker";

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
  amenities: [] as ListingAmenity[],
  show_utility_prices: false,
};

export function ListingCreateForm() {
  const t = useTranslations("properties.propertyListings");
  const tAmenities = useTranslations("amenities.picker");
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
      toast.error(t("form.errorPropertyTitleRequired"));
      return;
    }

    try {
      const { data: listing } = await createListing.mutateAsync({
        property_id: form.property_id,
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
        status,
      });
      toast.success(status === "PUBLISHED" ? t("form.publishedToast") : t("form.draftToast"));
      // Photos and videos need the listing to exist, so they are the next screen.
      router.push(listing ? `/property-listings/${listing.id}/edit` : "/property-listings");
    } catch (error) {
      toast.apiError(error, t("form.createFailed"));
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
          <CardTitle>{t("form.infoTitle")}</CardTitle>
        </CardHeader>
        <CardContent className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <label
            data-rumi="listing-place"
            className="block text-sm font-medium text-slate-700 sm:col-span-2"
          >
            {t("form.propertyLabel")} <span className="text-rose-600">*</span>
            <select
              value={form.property_id}
              onChange={(event) =>
                setForm((current) => ({ ...current, property_id: event.target.value }))
              }
              required
              className="focus:border-primary mt-1.5 h-11 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm outline-none"
            >
              <option value="">{t("form.propertyPlaceholder")}</option>
              {properties.map((property) => (
                <option key={property.id} value={property.id}>
                  {property.name} — {property.city}
                </option>
              ))}
            </select>
          </label>
          <div data-rumi="listing-title" className="sm:col-span-2">
            <Input
              label={t("form.titleLabel")}
              placeholder={t("form.titlePlaceholder")}
              maxLength={255}
              required
              value={form.title}
              onChange={(event) =>
                setForm((current) => ({ ...current, title: event.target.value }))
              }
            />
          </div>
          <div data-rumi="listing-description" className="sm:col-span-2">
            <Textarea
              label={t("form.descriptionLabel")}
              placeholder={t("form.descriptionPlaceholder")}
              rows={6}
              maxLength={5000}
              value={form.description}
              onChange={(event) =>
                setForm((current) => ({ ...current, description: event.target.value }))
              }
            />
          </div>
          <Input
            label={t("form.availableFromLabel")}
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
          <CardTitle>{tAmenities("title")}</CardTitle>
        </CardHeader>
        <CardContent>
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
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>{t("form.contactTitle")}</CardTitle>
        </CardHeader>
        <CardContent className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div
            data-rumi="listing-contact"
            className="rounded-lg border border-slate-200 bg-slate-50 px-4 py-3 sm:col-span-2"
          >
            <p className="text-xs font-medium text-slate-500">{t("form.ownerNameLabel")}</p>
            <p className="mt-1 font-semibold text-slate-900">
              {user?.fullName || t("form.ownerNameMissing")}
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
          <p className="text-sm text-slate-600 sm:col-span-2">{t("form.contactNote")}</p>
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
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>{t("form.seoSectionTitle")}</CardTitle>
        </CardHeader>
        <CardContent className="grid grid-cols-1 gap-4 sm:grid-cols-2">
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
          <div className="sm:col-span-2">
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
          <div className="sm:col-span-2">
            <SnippetPreview
              url={`${siteUrl}/vi/find-room/listing/…`}
              title={form.seo_title || form.title}
              description={form.seo_description || form.description}
              indexable
            />
          </div>
        </CardContent>
      </Card>

      <p className="rounded-lg border border-dashed border-slate-300 bg-slate-50 px-4 py-3 text-sm text-slate-600">
        {t("form.publishNote")}
      </p>
      <div className="flex flex-wrap justify-end gap-2">
        <Button
          type="button"
          variant="outline"
          onClick={() => router.push("/property-listings")}
        >
          {t("form.cancel")}
        </Button>
        <Button type="submit" variant="outline" loading={createListing.isPending}>
          {t("form.saveDraft")}
        </Button>
        <Button
          type="button"
          data-rumi="listing-publish"
          loading={createListing.isPending}
          onClick={() => void save("PUBLISHED")}
        >
          {t("form.createAndPublish")}
        </Button>
      </div>
    </form>
  );
}
