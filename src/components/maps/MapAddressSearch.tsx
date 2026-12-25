"use client";

import { useEffect, useId, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { LoaderCircle, MapPin, Search } from "lucide-react";
import { useTranslations } from "next-intl";
import { Input } from "@/components/ui/input";
import {
  getMapAddressPlace,
  getMapAddressSuggestions,
  type MapAddressPlace,
} from "@/lib/api/map-address";

export function MapAddressSearch({
  focus,
  disabled = false,
  onPlaceSelected,
}: {
  focus?: { latitude?: number | null; longitude?: number | null };
  disabled?: boolean;
  onPlaceSelected: (place: MapAddressPlace) => void;
}) {
  const t = useTranslations("properties.properties.form");
  const inputId = useId();
  const [value, setValue] = useState("");
  const [debouncedValue, setDebouncedValue] = useState("");
  const [selectionPending, setSelectionPending] = useState(false);
  const [selected, setSelected] = useState(false);
  const [placeError, setPlaceError] = useState(false);

  useEffect(() => {
    const timeout = window.setTimeout(() => setDebouncedValue(value.trim()), 250);
    return () => window.clearTimeout(timeout);
  }, [value]);

  const focusLatitude = focus?.latitude;
  const focusLongitude = focus?.longitude;
  const suggestions = useQuery({
    queryKey: [
      "map-address-suggestions",
      debouncedValue,
      focusLatitude ?? null,
      focusLongitude ?? null,
    ],
    queryFn: async ({ signal }) => {
      const response = await getMapAddressSuggestions(
        {
          text: debouncedValue,
          ...(focusLatitude != null && focusLongitude != null
            ? { focus_lat: focusLatitude, focus_lng: focusLongitude }
            : {}),
        },
        signal,
      );
      if (!response.success || !response.data) throw new Error("Address search failed");
      return response.data;
    },
    enabled: !disabled && !selected && debouncedValue.length >= 2,
    staleTime: 30_000,
    retry: false,
  });

  async function selectSuggestion(refId: string, display: string) {
    setSelectionPending(true);
    setSelected(true);
    setPlaceError(false);
    setValue(display);

    try {
      const response = await getMapAddressPlace(refId);
      if (!response.success || !response.data) throw new Error("Address details unavailable");
      onPlaceSelected(response.data);
    } catch {
      setPlaceError(true);
      setSelected(false);
    } finally {
      setSelectionPending(false);
    }
  }

  const showSuggestions = !disabled && !selected && debouncedValue.length >= 2 && !placeError;

  return (
    <div data-rumi="property-address" className="relative sm:col-span-2">
      <Input
        id={inputId}
        label={t("addressSearchLabel")}
        placeholder={t("addressSearchPlaceholder")}
        value={value}
        disabled={disabled || selectionPending}
        autoComplete="off"
        leftElement={<Search className="size-4" />}
        rightElement={
          selectionPending ? <LoaderCircle className="size-4 animate-spin" /> : undefined
        }
        onChange={(event) => {
          setValue(event.target.value);
          setSelected(false);
          setPlaceError(false);
        }}
        aria-autocomplete="list"
        aria-expanded={showSuggestions && Boolean(suggestions.data?.length)}
        aria-controls={`${inputId}-suggestions`}
      />

      {showSuggestions && (suggestions.isLoading || suggestions.data?.length) ? (
        <ul
          id={`${inputId}-suggestions`}
          role="listbox"
          className="absolute inset-x-0 top-full z-[1100] mt-1 max-h-64 overflow-y-auto rounded-lg border border-slate-200 bg-white p-1 shadow-lg"
        >
          {suggestions.isLoading ? (
            <li className="px-3 py-2 text-sm text-slate-500" role="status">
              {t("addressSearchLoading")}
            </li>
          ) : (
            suggestions.data?.map((suggestion) => (
              <li key={suggestion.ref_id} role="presentation">
                <button
                  type="button"
                  role="option"
                  aria-selected="false"
                  className="flex w-full items-start gap-2 rounded-md px-3 py-2 text-left text-sm text-slate-700 hover:bg-slate-50 focus-visible:bg-slate-50 focus-visible:outline-none"
                  onClick={() => void selectSuggestion(suggestion.ref_id, suggestion.display)}
                >
                  <MapPin className="mt-0.5 size-4 shrink-0 text-[#b85e15]" />
                  <span>{suggestion.display}</span>
                </button>
              </li>
            ))
          )}
        </ul>
      ) : null}

      {showSuggestions && suggestions.isError ? (
        <p className="mt-1 text-xs text-amber-700" role="status">
          {t("addressSearchUnavailable")}
        </p>
      ) : null}
      {placeError ? (
        <p className="mt-1 text-xs text-amber-700" role="alert">
          {t("addressPlaceUnavailable")}
        </p>
      ) : null}
      {value.trim().length > 0 && value.trim().length < 2 ? (
        <p className="mt-1 text-xs text-slate-500" role="status">
          {t("addressSearchMinChars")}
        </p>
      ) : null}
      {showSuggestions &&
      !suggestions.isLoading &&
      !suggestions.isError &&
      !suggestions.data?.length ? (
        <p className="mt-1 text-xs text-slate-500" role="status">
          {t("addressSearchNoResults")}
        </p>
      ) : null}
    </div>
  );
}
