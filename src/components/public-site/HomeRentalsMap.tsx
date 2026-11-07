"use client";

import dynamic from "next/dynamic";
import { ArrowRight, MapPin } from "lucide-react";
import { useMemo } from "react";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { usePublicListings, type PublicProperty } from "@/lib/api/public-marketplace";

const HomeRentalMapCanvas = dynamic(() => import("./HomeRentalMapCanvas"), {
  ssr: false,
  loading: () => <div className="h-full animate-pulse bg-[#e8eff3]" aria-hidden="true" />,
});

function hasValidCoordinates(listing: PublicProperty): boolean {
  return (
    listing.latitude != null &&
    listing.longitude != null &&
    Number.isFinite(listing.latitude) &&
    Number.isFinite(listing.longitude) &&
    listing.latitude >= -90 &&
    listing.latitude <= 90 &&
    listing.longitude >= -180 &&
    listing.longitude <= 180
  );
}

export function HomeRentalsMap() {
  const mapText = useTranslations("public.findRoom.map");
  const findRoomText = useTranslations("public.findRoom");
  const landingText = useTranslations("public.landing");
  const query = usePublicListings({ page: 1, pageSize: 8 });
  const rows = query.data?.data?.rows ?? [];
  const locatedListings = useMemo(() => rows.filter(hasValidCoordinates), [rows]);

  return (
    <div className="min-w-0">
      <div className="mb-3 flex items-end justify-between gap-4">
        <div>
          <h3 className="text-base font-semibold tracking-[-0.02em] text-slate-950">
            {mapText("title")}
          </h3>
          <p className="mt-1 text-xs leading-5 text-slate-600">{mapText("subtitle")}</p>
        </div>
        <Link
          href="/find-room"
          className="inline-flex shrink-0 items-center gap-1.5 text-xs font-semibold text-[#123b70] hover:text-[#b85e15] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#123b70]"
        >
          {landingText("openFindRoom")}
          <ArrowRight className="size-3.5" aria-hidden="true" />
        </Link>
      </div>

      <div className="[perspective:1400px]">
        <div className="relative h-[330px] overflow-hidden rounded-xl border-4 border-white bg-[#e8eff3] shadow-[0_24px_42px_-24px_rgba(15,23,42,0.55)] sm:h-[370px] lg:h-[410px] lg:[transform-origin:center_44%] lg:[transform:perspective(1400px)_rotateX(25deg)_rotateZ(-2deg)_scale(0.96)]">
          {query.isLoading ? (
            <div
              className="flex h-full animate-pulse items-center justify-center bg-[#e8eff3]"
              aria-busy="true"
              aria-label={findRoomText("loadingListingsAria")}
            />
          ) : query.isError ? (
            <div className="flex h-full flex-col items-center justify-center gap-3 bg-[#f4f7f9] px-6 text-center">
              <p role="alert" className="max-w-sm text-sm leading-6 text-slate-700">
                {findRoomText("loadError")}
              </p>
              <button
                type="button"
                onClick={() => void query.refetch()}
                className="text-sm font-semibold text-[#123b70] underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#123b70]"
              >
                {findRoomText("retry")}
              </button>
            </div>
          ) : locatedListings.length ? (
            <HomeRentalMapCanvas listings={locatedListings} />
          ) : (
            <div className="flex h-full flex-col items-center justify-center gap-3 bg-[#f4f7f9] px-6 text-center">
              <MapPin className="size-6 text-[#b85e15]" aria-hidden="true" />
              <p role="status" className="max-w-sm text-sm leading-6 text-slate-600">
                {rows.length ? mapText("noCoordinates") : findRoomText("noResultsHint")}
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
