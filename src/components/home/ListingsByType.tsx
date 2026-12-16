"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { ArrowRight } from "lucide-react";
import { Link } from "@/i18n/navigation";
import { usePublicListings, type PublicProperty } from "@/lib/api/public-marketplace";
import { citiesOf, type ListingFacet } from "@/lib/home/facets";
import { cn } from "@/lib/utils";
import { ListingRow, ROW_SIZE } from "./ListingRow";
import { NearbyButton, NearbyGroup, useCurrentPosition } from "./NearbyListings";

const GROUPS = [
  { kind: "room", type: "DORM" },
  { kind: "studio", type: "MINI_APARTMENT" },
  { kind: "house", type: "HOUSE" },
] as const;
const MAX_CITIES = 7;

export function ListingsByType({ facets }: { facets: ListingFacet[] }) {
  const t = useTranslations("public.homeListings");
  const near = useCurrentPosition();
  // Without facets (backend briefly down at render) every type is still tried.
  const groups = facets.length
    ? GROUPS.filter(({ type }) => facets.some((facet) => facet.property_type === type))
    : GROUPS;

  return (
    <section
      id="phong-trong"
      aria-labelledby="home-listings-heading"
      className="scroll-mt-40 bg-white"
    >
      <div className="mx-auto max-w-7xl px-5 py-14 sm:px-8 lg:px-10 lg:py-16">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
          <h2
            id="home-listings-heading"
            className="text-3xl font-semibold tracking-[-0.035em] text-slate-950 sm:text-4xl"
          >
            {t("title")}
          </h2>
          <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
            <NearbyButton locating={near.locating} onClick={near.locate} />
            <SeeAll href="/find-room" label={t("openFindRoom")} />
          </div>
        </div>
        {near.error && (
          <p
            role="alert"
            className="mt-4 rounded-2xl bg-amber-50 p-4 text-sm leading-6 text-amber-900"
          >
            {t(near.error === "denied" ? "locationDenied" : "locationUnavailable")}
          </p>
        )}
        <div className="mt-9 space-y-12">
          {near.position && <NearbyGroup position={near.position} onClear={near.clear} />}
          {groups.map((group) => (
            <ListingGroup key={group.kind} {...group} facets={facets} />
          ))}
        </div>
      </div>
    </section>
  );
}

function SeeAll({ href, label }: { href: string; label: string }) {
  return (
    <Link
      href={href}
      className="group inline-flex shrink-0 items-center gap-1.5 rounded-sm text-sm font-semibold text-[#123b70] hover:text-[#b85e15] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#123b70]"
    >
      {label}
      <ArrowRight
        className="size-4 transition-transform group-hover:translate-x-0.5 motion-reduce:transition-none"
        aria-hidden="true"
      />
    </Link>
  );
}

function ListingGroup({
  kind,
  type,
  facets,
}: {
  kind: (typeof GROUPS)[number]["kind"];
  type: PublicProperty["property_type"];
  facets: ListingFacet[];
}) {
  const t = useTranslations("public.homeListings");
  const [city, setCity] = useState("");
  const cities = citiesOf(facets, type).slice(0, MAX_CITIES);
  const query = usePublicListings({
    property_type: type,
    ...(city ? { city } : {}),
    pageSize: ROW_SIZE,
  });
  const listings = [...(query.data?.data?.rows ?? [])].sort(
    (a, b) => Number(b.media.length > 0) - Number(a.media.length > 0),
  );
  const name = t(`kinds.${kind}`);
  const allHref = `/find-room?kind=${kind}${city ? `&city=${encodeURIComponent(city)}` : ""}`;

  return (
    <div>
      <div className="flex items-baseline justify-between gap-4">
        <h3 className="text-xl font-semibold tracking-[-0.02em] text-slate-950 sm:text-2xl">
          {name}
        </h3>
        <SeeAll href={allHref} label={t("seeAll")} />
      </div>

      {cities.length > 1 && (
        <div
          role="group"
          aria-label={t("cityFilterAria", { kind: name })}
          className="-mx-5 mt-4 flex [scrollbar-width:none] gap-2 overflow-x-auto px-5 py-1 sm:mx-0 sm:flex-wrap sm:px-0 [&::-webkit-scrollbar]:hidden"
        >
          {[{ city: "", count: 0 }, ...cities].map((item) => (
            <button
              key={item.city || "all"}
              type="button"
              aria-pressed={city === item.city}
              onClick={() => setCity(item.city)}
              className={cn(
                "h-10 shrink-0 rounded-full px-4 text-sm font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#123b70]",
                city === item.city
                  ? "bg-[#123b70] text-white"
                  : "bg-[#eef4fb] text-[#123b70] hover:bg-[#dce9f7]",
              )}
            >
              {item.city || t("allCities")}
            </button>
          ))}
        </div>
      )}

      {query.isError ? (
        <p role="alert" className="mt-5 rounded-2xl bg-rose-50 p-5 text-sm text-rose-900">
          {t("loadError")}{" "}
          <button
            type="button"
            onClick={() => void query.refetch()}
            className="font-semibold underline"
          >
            {t("retry")}
          </button>
        </p>
      ) : !query.isLoading && listings.length === 0 ? (
        <p className="mt-5 rounded-2xl bg-slate-50 p-5 text-sm text-slate-600">{t("empty")}</p>
      ) : (
        <ListingRow
          key={city}
          listings={listings}
          loading={query.isLoading}
          fetching={query.isPlaceholderData}
          label={name}
          seeAllHref={allHref}
        />
      )}
    </div>
  );
}
