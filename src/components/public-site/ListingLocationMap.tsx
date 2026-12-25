"use client";

import { useEffect, useRef, useState } from "react";
import { useTranslations } from "next-intl";
import { ExternalLink } from "lucide-react";
import { Map as TrackAsiaMap, Marker, NavigationControl, Popup } from "trackasia-gl";
import { formatPublicListingAddress } from "@/lib/public-listing-location";
import type { PublicProperty } from "@/lib/api/public-marketplace";
import {
  getGoogleMapsLocationUrl,
  getTrackAsiaLocationUrl,
  getTrackAsiaStyleUrl,
} from "@/lib/maps/map-links";
import "trackasia-gl/dist/trackasia-gl.css";

const style = getTrackAsiaStyleUrl();

export default function ListingLocationMap({ listing }: { listing: PublicProperty }) {
  const t = useTranslations("public.locationMap");
  const container = useRef<HTMLDivElement>(null);
  const map = useRef<TrackAsiaMap | null>(null);
  const [ready, setReady] = useState(false);
  const [unavailable, setUnavailable] = useState(!style);
  const [is3D, setIs3D] = useState(false);
  const { latitude, longitude, title } = listing;
  const address = formatPublicListingAddress(
    listing.address_line,
    listing.ward,
    listing.district,
    listing.city,
  );

  useEffect(() => {
    if (!container.current || !style || latitude == null || longitude == null) return;
    const position: [number, number] = [longitude, latitude];

    let instance: TrackAsiaMap;
    try {
      instance = new TrackAsiaMap({
        container: container.current,
        style,
        center: position,
        zoom: 17,
        minZoom: 1,
        maxPitch: 60,
      });
    } catch {
      const timer = window.setTimeout(() => setUnavailable(true), 0);
      return () => window.clearTimeout(timer);
    }
    map.current = instance;
    instance.addControl(new NavigationControl());

    const content = document.createElement("div");
    content.className = "min-w-48";
    const heading = document.createElement("p");
    heading.className = "font-semibold text-slate-900";
    heading.textContent = title;
    const location = document.createElement("p");
    location.className = "mt-1 text-xs leading-5 text-slate-600";
    location.textContent = address;
    content.append(heading, location);

    const button = document.createElement("button");
    button.type = "button";
    button.className =
      "size-5 rounded-full border-[3px] border-blue-100 bg-[#123b70] shadow-md";
    button.setAttribute("aria-label", title);
    button.title = title;
    const popup = new Popup({ offset: 15 }).setDOMContent(content);
    const marker = new Marker({ element: button })
      .setLngLat(position)
      .setPopup(popup)
      .addTo(instance);
    const resizeObserver = new ResizeObserver(() => instance.resize());
    resizeObserver.observe(container.current);

    instance.on("error", () => setUnavailable(true));
    instance.on("idle", () => {
      if (instance.isStyleLoaded() && instance.areTilesLoaded()) setUnavailable(false);
    });
    instance.on("load", () => {
      setReady(Boolean(instance.getSource("base")));
      setUnavailable(false);
    });

    return () => {
      resizeObserver.disconnect();
      marker.remove();
      instance.remove();
      map.current = null;
      setReady(false);
      setIs3D(false);
    };
  }, [address, latitude, longitude, title]);

  if (latitude == null || longitude == null) return null;

  function toggle3D() {
    const instance = map.current;
    if (!instance || latitude == null || longitude == null) return;
    if (!instance.getLayer("heyroom-buildings-3d")) {
      const labels = instance
        .getStyle()
        .layers.find((layer) => layer.type === "symbol" && layer.layout?.["text-field"]);
      instance.addLayer(
        {
          id: "heyroom-buildings-3d",
          type: "fill-extrusion",
          source: "base",
          "source-layer": "building",
          minzoom: 15,
          filter: ["all", ["has", "height"], ["!=", ["get", "hide_3d"], true]],
          paint: {
            "fill-extrusion-color": "#a3b6cd",
            "fill-extrusion-height": ["to-number", ["get", "height"], 0],
            "fill-extrusion-base": ["to-number", ["get", "min_height"], 0],
            "fill-extrusion-opacity": 0.78,
          },
        },
        labels?.id,
      );
    }
    instance.setLayoutProperty(
      "heyroom-buildings-3d",
      "visibility",
      is3D ? "none" : "visible",
    );
    instance.easeTo({
      center: [longitude, latitude],
      zoom: Math.max(instance.getZoom(), 16),
      pitch: is3D ? 0 : 45,
      bearing: is3D ? 0 : -17.6,
    });
    setIs3D(!is3D);
  }

  return (
    <div>
      <div className="relative overflow-hidden border border-slate-200">
        <div ref={container} className="h-80 w-full bg-[#f1eee7]" />
        {ready && !unavailable && (
          <button
            type="button"
            aria-pressed={is3D}
            onClick={toggle3D}
            className="absolute top-3 left-3 rounded-md bg-white px-3 py-2 text-sm font-semibold text-[#123b70] shadow"
          >
            {t("buildings3D")}
          </button>
        )}
        {unavailable && (
          <div
            className="pointer-events-none absolute inset-x-3 top-3 rounded-md bg-white/95 px-3 py-2 text-center text-xs text-amber-800 shadow"
            role="status"
          >
            {t("mapUnavailable")}
          </div>
        )}
      </div>
      <div className="mt-3 flex flex-wrap gap-x-6 gap-y-2">
        {[
          {
            href: getTrackAsiaLocationUrl(latitude, longitude),
            label: t("openInTrackAsia"),
          },
          {
            href: getGoogleMapsLocationUrl(latitude, longitude),
            label: t("openInGoogleMaps"),
          },
        ].map(({ href, label }) => (
          <a
            key={href}
            href={href}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#123b70] underline underline-offset-4"
          >
            {label} <ExternalLink className="size-3.5" aria-hidden="true" />
          </a>
        ))}
      </div>
    </div>
  );
}
