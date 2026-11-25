"use client";

import dynamic from "next/dynamic";
import { useMemo } from "react";
import { ChevronsLeft, ChevronsRight, Maximize2, MapPin } from "lucide-react";
import { useTranslations } from "next-intl";
import type { PublicProperty } from "@/lib/api/public-marketplace";
import { hasValidCoordinates } from "./listing-coordinates";

const MapCanvas = dynamic(() => import("./PublicListingMapCanvas"), {
  ssr: false,
  loading: () => <div className="h-full animate-pulse bg-[#f1eee7]" />,
});

export function ListingMapPreview({
  open,
  onToggle,
  listings,
  focusedId,
  onFocusListing,
  onExpand,
}: {
  open: boolean;
  onToggle: () => void;
  listings: PublicProperty[];
  focusedId: string | null;
  onFocusListing: (listingId: string) => void;
  onExpand: () => void;
}) {
  const t = useTranslations("public.findRoom.map");
  const pageT = useTranslations("public.findRoom");
  const located = useMemo(() => listings.filter(hasValidCoordinates), [listings]);
  const focused = listings.find((listing) => listing.listing_id === focusedId);
  const toggleLabel = t(open ? "collapsePreview" : "openPreview");
  const selectedId = focused && hasValidCoordinates(focused) ? focused.listing_id : null;

  return (
    <aside
      aria-label={t("previewTitle")}
      className={`hidden min-w-0 overflow-hidden border border-[#e8e2d8] bg-white min-[100rem]:block ${
        open
          ? "sticky top-6 self-start rounded-xl shadow-sm"
          : "fixed top-1/2 right-0 z-20 -translate-y-1/2 rounded-l-xl border-r-0 shadow-md"
      }`}
    >
      <div
        className={
          open ? "flex items-center gap-2 border-b border-[#eee9e0] px-4 py-3" : "flex"
        }
      >
        {open && (
          <>
            <h2 className="mr-auto flex items-center gap-2 text-sm font-semibold text-[#123b70]">
              <MapPin className="size-4 shrink-0" aria-hidden="true" />
              {t("previewTitle")}
            </h2>
            <button
              type="button"
              onClick={onExpand}
              aria-controls="find-room-map"
              aria-label={t("expandMap")}
              title={t("expandMap")}
              className="inline-flex min-h-10 shrink-0 items-center gap-1.5 rounded-lg border border-slate-200 px-2.5 text-xs font-semibold text-[#123b70] transition hover:bg-[#edf3fb] focus-visible:outline-2 focus-visible:outline-offset-2"
            >
              <Maximize2 className="size-3.5" aria-hidden="true" />
              {t("expand")}
            </button>
          </>
        )}
        <button
          type="button"
          onClick={onToggle}
          aria-controls="rental-map-preview"
          aria-expanded={open}
          aria-label={toggleLabel}
          title={toggleLabel}
          className={`inline-flex min-h-11 shrink-0 items-center justify-center text-[#123b70] transition hover:bg-[#edf3fb] focus-visible:outline-2 focus-visible:-outline-offset-2 ${
            open
              ? "size-11 rounded-lg border border-slate-200"
              : "gap-1.5 px-3 text-xs font-semibold"
          }`}
        >
          {open ? (
            <ChevronsRight className="size-5" aria-hidden="true" />
          ) : (
            <>
              <ChevronsLeft className="size-5" aria-hidden="true" />
              <span>{pageT("showMap")}</span>
            </>
          )}
        </button>
      </div>
      <div id="rental-map-preview" hidden={!open}>
        {open && (
          <>
            <div className="h-[min(62svh,620px)] min-h-[360px] overflow-hidden">
              {located.length ? (
                <MapCanvas
                  listings={located}
                  selectedId={selectedId}
                  highlightedId={selectedId}
                  onSelect={onFocusListing}
                />
              ) : (
                <div className="grid h-full place-items-center bg-[#f5f1e9] p-4 text-center text-sm text-slate-600">
                  {t("noCoordinates")}
                </div>
              )}
            </div>
            <div className="flex min-h-16 flex-col justify-center border-t border-[#eee9e0] px-4 py-3">
              {focused ? (
                <>
                  <p className="truncate text-sm font-semibold text-slate-900">
                    {focused.title}
                  </p>
                  <p className="mt-1 truncate text-xs text-slate-600">
                    {selectedId
                      ? [focused.ward, focused.city].filter(Boolean).join(", ")
                      : t("listingWithoutCoordinates")}
                  </p>
                </>
              ) : (
                <p className="text-xs leading-5 text-slate-600">{t("previewHint")}</p>
              )}
            </div>
          </>
        )}
      </div>
    </aside>
  );
}
