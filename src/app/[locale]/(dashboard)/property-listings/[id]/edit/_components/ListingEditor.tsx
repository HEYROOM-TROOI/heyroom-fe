"use client";

import { useCallback, useEffect, useState, type FormEvent, type ReactNode } from "react";
import { useLocale, useTranslations } from "next-intl";
import { CircleCheck, Circle, ExternalLink, EyeOff, MapPin, Megaphone } from "lucide-react";
import { RemovedNotice } from "@/app/[locale]/(dashboard)/property-listings/_components/RemovedNotice";
import { AmenityPicker } from "@/app/[locale]/(dashboard)/property-listings/_components/AmenityPicker";
import { ListingStatusBadge } from "@/app/[locale]/(dashboard)/property-listings/_components/ListingStatusBadge";
import { ListingMediaEditor } from "./ListingMediaEditor";
import { CharCounter } from "@/components/seo/CharCounter";
import { SnippetPreview } from "@/components/seo/SnippetPreview";
import { PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Spinner } from "@/components/ui/spinner";
import { Textarea } from "@/components/ui/textarea";
import { Link } from "@/i18n/navigation";
import type { AppLocale } from "@/i18n/routing";
import {
  isVideoMedia,
  useManagedPropertyListing,
  useUpdateManagedPropertyListing,
  type ManagedPropertyListing,
} from "@/lib/api/property-listings";
import { publicListingMediaUrl } from "@/lib/api/public-marketplace";
import siteUrl from "@/lib/configs/site-url";
import { listingSteps, type ListingStep } from "@/lib/listing-steps";
import { formatPublicListingRentParts } from "@/lib/public-listing-price";
import { useAuthStore } from "@/lib/stores";
import { toast } from "@/lib/utils/toast";

export function ListingEditor({ listingId }: { listingId: string }) {
  const t = useTranslations("properties.propertyListings");
  const query = useManagedPropertyListing(listingId);
  const listing = query.data?.data;
  if (listing) return <Editor key={listing.id} listing={listing} />;
  return query.isError ? (
    <div className="rounded-lg border border-slate-200 bg-white p-8 text-center">
      <p className="font-semibold text-slate-900">{t("editor.loadError")}</p>
      <Button asChild variant="outline" className="mt-4 h-11 rounded-md">
        <Link href="/property-listings">{t("editor.backToList")}</Link>
      </Button>
    </div>
  ) : (
    <div className="flex min-h-80 items-center justify-center">
      <Spinner />
    </div>
  );
}

const formOf = (listing: ManagedPropertyListing) => ({
  title: listing.title,
  description: listing.description ?? "",
  available_from: listing.available_from ?? "",
  seo_title: listing.seo_title ?? "",
  seo_description: listing.seo_description ?? "",
  contact_phone: listing.contact_phone ?? "",
  contact_email: listing.contact_email ?? "",
  contact_zalo: listing.contact_zalo ?? "",
  amenities: listing.amenities,
  show_utility_prices: listing.show_utility_prices,
});
type Form = ReturnType<typeof formOf>;
const same = (a: Form, b: Form) => JSON.stringify(a) === JSON.stringify(b);

function Editor({ listing }: { listing: ManagedPropertyListing }) {
  const t = useTranslations("properties.propertyListings");
  const tAmenities = useTranslations("amenities.picker");
  const user = useAuthStore((state) => state.user);
  const [saved, setSaved] = useState(() => formOf(listing));
  const [form, setForm] = useState(saved);
  const [uploading, setUploading] = useState(false);
  const update = useUpdateManagedPropertyListing();
  const dirty = !same(form, saved);
  const set = (change: Partial<Form>) => setForm((current) => ({ ...current, ...change }));
  const onUploadingChange = useCallback((value: boolean) => setUploading(value), []);

  useEffect(() => {
    if (!dirty && !uploading) return;
    const warn = (event: BeforeUnloadEvent) => event.preventDefault();
    // Menu links change the page without a browser "leave" event, so ask here too.
    const ask = (event: MouseEvent) => {
      const link = event.target instanceof Element ? event.target.closest("a[href]") : null;
      if (!link || link.getAttribute("target") === "_blank" || event.ctrlKey || event.metaKey)
        return;
      if (
        link.getAttribute("href")?.startsWith("#") ||
        window.confirm(t("editor.leaveConfirm"))
      )
        return;
      event.preventDefault();
      event.stopPropagation();
    };
    window.addEventListener("beforeunload", warn);
    document.addEventListener("click", ask, true);
    return () => {
      window.removeEventListener("beforeunload", warn);
      document.removeEventListener("click", ask, true);
    };
  }, [dirty, uploading, t]);

  /** Without a status the listing stays as visible as it is. Text typed so far goes along when the listing is published. */
  async function save(status?: "DRAFT" | "PUBLISHED") {
    if (form.title.trim().length < 3) {
      toast.error(t("form.errorTitleRequired"));
      document.getElementById("listing-content")?.scrollIntoView({ behavior: "smooth" });
      return;
    }
    const text = (value: string) => value.trim() || null;
    try {
      const { data } = await update.mutateAsync({
        id: listing.id,
        data: {
          title: form.title.trim(),
          description: text(form.description),
          available_from: form.available_from || null,
          seo_title: text(form.seo_title),
          seo_description: text(form.seo_description),
          contact_phone: text(form.contact_phone),
          contact_email: text(form.contact_email),
          contact_zalo: text(form.contact_zalo),
          amenities: form.amenities,
          show_utility_prices: form.show_utility_prices,
          ...(status ? { status } : {}),
        },
      });
      const next = data ? formOf(data) : form;
      setSaved(next);
      setForm(next);
      toast.success(
        status === "PUBLISHED"
          ? t("form.publishedToast")
          : status === "DRAFT"
            ? t("page.hiddenToast")
            : t("editor.savedToast"),
      );
    } catch (error) {
      toast.apiError(error, t("editor.saveFailed"));
    }
  }

  const live = {
    ...listing,
    ...form,
    description: form.description || null,
    contact_phone: form.contact_phone || null,
    contact_zalo: form.contact_zalo || null,
  };

  return (
    <form
      className="flex flex-col gap-6"
      noValidate
      onSubmit={(event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        void save();
      }}
    >
      <PageHeader
        title={t("editor.title")}
        description={[listing.room_name, listing.property_name, listing.address]
          .filter(Boolean)
          .join(" · ")}
        breadcrumbs={[
          { label: t("page.title"), href: "/property-listings" },
          { label: listing.title },
        ]}
      />
      <RemovedNotice listing={listing} />
      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_20rem]">
        <div className="order-2 flex min-w-0 flex-col gap-6 lg:order-1">
          <Section
            id="listing-photos"
            title={t("editor.mediaTitle")}
            hint={t("editor.mediaHint")}
          >
            <ListingMediaEditor listing={listing} onUploadingChange={onUploadingChange} />
          </Section>

          <Section id="listing-content" title={t("editor.contentTitle")}>
            <div className="space-y-5">
              <Input
                label={t("form.titleLabel")}
                placeholder={t("form.titlePlaceholder")}
                value={form.title}
                maxLength={255}
                required
                className="h-11 rounded-md"
                onChange={(event) => set({ title: event.target.value })}
              />
              <Textarea
                label={t("form.descriptionLabel")}
                placeholder={t("form.descriptionPlaceholder")}
                rows={8}
                maxLength={5000}
                value={form.description}
                className="rounded-md"
                onChange={(event) => set({ description: event.target.value })}
              />
              <Input
                label={t("form.availableFromLabel")}
                type="date"
                containerClassName="sm:max-w-60"
                className="h-11 rounded-md"
                value={form.available_from}
                onChange={(event) => set({ available_from: event.target.value })}
              />
            </div>
          </Section>

          <Section id="listing-amenities" title={tAmenities("title")}>
            <AmenityPicker
              amenities={form.amenities}
              onAmenitiesChange={(amenities) => set({ amenities })}
              showUtilityPrices={form.show_utility_prices}
              onShowUtilityPricesChange={(show_utility_prices) => set({ show_utility_prices })}
            />
          </Section>

          <Section
            id="listing-contact"
            title={t("form.contactTitle")}
            hint={t("form.dialogContactNote")}
          >
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 rounded-md bg-slate-50 px-4 py-3 text-sm sm:col-span-2">
                <span className="text-slate-600">
                  {t("form.ownerNameLabel")}:{" "}
                  <strong className="font-semibold text-slate-900">
                    {listing.owner_name || user?.fullName || t("form.ownerNameMissing")}
                  </strong>
                </span>
                {user && (
                  <button
                    type="button"
                    className="text-brand-navy min-h-10 font-semibold underline-offset-4 hover:underline"
                    onClick={() =>
                      set({ contact_phone: user.phone || "", contact_email: user.email || "" })
                    }
                  >
                    {t("form.fillFromAccount")}
                  </button>
                )}
              </div>
              <Input
                label={t("form.phoneLabel")}
                type="tel"
                maxLength={25}
                className="h-11 rounded-md"
                value={form.contact_phone}
                onChange={(event) => set({ contact_phone: event.target.value })}
              />
              <Input
                label={t("form.zaloLabel")}
                maxLength={100}
                className="h-11 rounded-md"
                value={form.contact_zalo}
                onChange={(event) => set({ contact_zalo: event.target.value })}
              />
              <Input
                label={t("form.emailLabel")}
                type="email"
                maxLength={255}
                className="h-11 rounded-md"
                value={form.contact_email}
                onChange={(event) => set({ contact_email: event.target.value })}
              />
            </div>
          </Section>

          <details className="rounded-lg border border-slate-200 bg-white px-5 py-4 sm:px-6">
            <summary className="cursor-pointer font-medium text-slate-700">
              {t("form.seoAdvancedTitle")}
            </summary>
            <div className="mt-5 space-y-4">
              <div>
                <Input
                  label={t("form.seoTitleLabel")}
                  maxLength={255}
                  className="h-11 rounded-md"
                  value={form.seo_title}
                  onChange={(event) => set({ seo_title: event.target.value })}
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
                  className="rounded-md"
                  value={form.seo_description}
                  onChange={(event) => set({ seo_description: event.target.value })}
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

          {dirty && (
            // Rumi stands in the bottom right corner of a phone; the bar leaves that corner free.
            <div className="sticky bottom-2 z-30 mr-14 flex flex-wrap items-center justify-between gap-3 rounded-lg border border-slate-300 bg-white px-4 py-3 shadow-lg sm:mr-20 lg:mr-0">
              <p className="text-sm font-medium text-slate-800">{t("editor.unsaved")}</p>
              <div className="flex gap-2">
                <Button
                  type="button"
                  variant="ghost"
                  className="h-11 rounded-md"
                  onClick={() => setForm(saved)}
                >
                  {t("editor.discard")}
                </Button>
                <Button
                  type="submit"
                  className="h-11 rounded-md"
                  loading={update.isPending}
                  disabled={update.isPending}
                >
                  {t("form.saveChanges")}
                </Button>
              </div>
            </div>
          )}
        </div>

        <aside className="order-1 flex flex-col gap-4 lg:sticky lg:top-0 lg:order-2">
          <Visibility
            listing={listing}
            pending={update.isPending}
            blocked={uploading}
            onChange={(status) => void save(status)}
          />
          <Checklist listing={live} />
          <Preview listing={live} />
        </aside>
      </div>
    </form>
  );
}

function Section({
  id,
  title,
  hint,
  children,
}: {
  id: string;
  title: string;
  hint?: string;
  children: ReactNode;
}) {
  return (
    <section
      id={id}
      className="scroll-mt-4 rounded-lg border border-slate-200 bg-white p-5 sm:p-6"
    >
      <h2 className="text-lg font-semibold text-slate-900">{title}</h2>
      {hint && <p className="mt-1 text-sm leading-6 text-slate-600">{hint}</p>}
      <div className="mt-5">{children}</div>
    </section>
  );
}

function Visibility({
  listing,
  pending,
  blocked,
  onChange,
}: {
  listing: ManagedPropertyListing;
  pending: boolean;
  blocked: boolean;
  onChange: (status: "DRAFT" | "PUBLISHED") => void;
}) {
  const t = useTranslations("properties.propertyListings");
  const published = listing.status === "PUBLISHED";
  return (
    <div className="rounded-lg border border-slate-200 bg-white p-5">
      <ListingStatusBadge listing={listing} />
      <p className="mt-3 text-sm leading-6 text-slate-700">
        {t(
          published
            ? listing.publicly_visible
              ? "editor.visibleHint"
              : "editor.noRoomHint"
            : "editor.draftHint",
        )}
      </p>
      {!listing.removed_at && (
        <div className="mt-4 grid gap-2">
          {listing.publicly_visible && (
            <Button
              asChild
              variant="outline"
              className="h-11 rounded-md"
              leftIcon={<ExternalLink className="size-4" />}
            >
              <Link
                href={`/find-room/listing/${encodeURIComponent(listing.slug)}`}
                target="_blank"
              >
                {t("page.viewPublicPage")}
              </Link>
            </Button>
          )}
          <Button
            type="button"
            variant={published ? "ghost" : "primary"}
            className="h-11 rounded-md"
            disabled={pending || blocked}
            leftIcon={
              published ? <EyeOff className="size-4" /> : <Megaphone className="size-4" />
            }
            onClick={() => onChange(published ? "DRAFT" : "PUBLISHED")}
          >
            {published ? t("page.hide") : t("editor.publish")}
          </Button>
        </div>
      )}
    </div>
  );
}

const STEP_SECTION: Record<ListingStep, string> = {
  photos: "listing-photos",
  video: "listing-photos",
  description: "listing-content",
  amenities: "listing-amenities",
  contact: "listing-contact",
};

function Checklist({ listing }: { listing: ManagedPropertyListing }) {
  const t = useTranslations("properties.propertyListings");
  const steps = listingSteps(listing);
  const done = steps.filter((step) => step.done).length;
  return (
    <div className="hidden rounded-lg border border-slate-200 bg-white p-5 lg:block">
      <div className="flex items-baseline justify-between gap-3">
        <h2 className="font-semibold text-slate-900">
          {t(done === steps.length ? "steps.complete" : "steps.title")}
        </h2>
        <span className="text-sm text-slate-500 tabular-nums">
          {done}/{steps.length}
        </span>
      </div>
      <ul className="mt-2">
        {steps.map((step) => (
          <li key={step.key}>
            <button
              type="button"
              onClick={() =>
                document
                  .getElementById(STEP_SECTION[step.key])
                  ?.scrollIntoView({ behavior: "smooth" })
              }
              className="flex min-h-10 w-full items-center gap-2.5 text-left text-sm text-slate-700 hover:text-slate-950"
            >
              {step.done ? (
                <CircleCheck className="size-5 shrink-0 text-emerald-600" aria-hidden />
              ) : (
                <Circle className="size-5 shrink-0 text-slate-300" aria-hidden />
              )}
              <span className={step.done ? "text-slate-500" : "font-medium"}>
                {t(`steps.${step.key}`)}
              </span>
              <span className="sr-only">{t(step.done ? "steps.done" : "steps.missing")}</span>
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}

/** The card visitors see in the search results, with what is typed right now. */
function Preview({ listing }: { listing: ManagedPropertyListing }) {
  const t = useTranslations("properties.propertyListings");
  const locale = useLocale() as AppLocale;
  const cover = listing.media.find((item) => !isVideoMedia(item));
  const rent = formatPublicListingRentParts(
    { rooms: [], monthly_rent: listing.monthly_rent },
    locale,
  );
  return (
    <div className="hidden rounded-lg border border-slate-200 bg-white p-5 lg:block">
      <h2 className="font-semibold text-slate-900">{t("editor.previewTitle")}</h2>
      <div className="mt-3 aspect-[12/10] overflow-hidden rounded-md bg-slate-100">
        {cover ? (
          // eslint-disable-next-line @next/next/no-img-element -- private file served by our API
          <img
            src={publicListingMediaUrl(cover.url)}
            alt=""
            className="size-full object-cover"
          />
        ) : (
          <span className="flex h-full items-center justify-center text-sm text-slate-500">
            {t("editor.previewNoPhoto")}
          </span>
        )}
      </div>
      <p className="mt-3 line-clamp-1 font-semibold text-slate-900">{listing.title}</p>
      <p className="mt-1 flex items-center gap-1.5 text-sm text-slate-500">
        <MapPin className="size-4 shrink-0" aria-hidden />
        <span className="truncate">{listing.address}</span>
      </p>
      <p className="mt-2 flex items-baseline justify-between gap-2">
        <span>
          <span className="text-brand-navy text-xl font-bold tabular-nums">{rent.amount}</span>{" "}
          <span className="text-xs font-medium text-slate-600">{rent.unit}</span>
        </span>
        {listing.area_m2 ? (
          <span className="text-sm text-slate-500">{listing.area_m2} m²</span>
        ) : null}
      </p>
    </div>
  );
}
