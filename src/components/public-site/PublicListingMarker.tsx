"use client";

import { useEffect, useRef, type ReactNode } from "react";
import {
  divIcon,
  type LeafletEventHandlerFnMap,
  type LatLngExpression,
  type Marker as LeafletMarker,
  type Tooltip as LeafletTooltip,
} from "leaflet";
import { Marker, Tooltip } from "react-leaflet";

const listingMarkerIcon = divIcon({
  className: "heyroom-listing-marker",
  html: '<span data-listing-marker-dot aria-hidden="true" style="display:block;width:20px;height:20px;border-radius:9999px;background:#b85e15;border:3px solid #fff7ed;box-shadow:0 2px 8px rgba(15,23,42,.28);transition:background-color .2s ease,border-color .2s ease,box-shadow .2s ease"></span>',
  iconSize: [20, 20],
  iconAnchor: [10, 10],
  popupAnchor: [0, -12],
  tooltipAnchor: [0, -12],
});

export function PublicListingMarker({
  position,
  label,
  active = false,
  showLabel = true,
  eventHandlers,
  children,
}: {
  position: LatLngExpression;
  label: string;
  active?: boolean;
  showLabel?: boolean;
  eventHandlers?: LeafletEventHandlerFnMap;
  children?: ReactNode;
}) {
  const markerRef = useRef<LeafletMarker | null>(null);
  const tooltipRef = useRef<LeafletTooltip | null>(null);

  useEffect(() => {
    const markerElement = markerRef.current?.getElement();
    markerElement?.setAttribute("aria-label", label);
    markerElement?.setAttribute("title", label);
    const markerDot = markerElement?.querySelector<HTMLElement>("[data-listing-marker-dot]");

    if (!markerDot) return;

    markerDot.style.backgroundColor = active ? "#123b70" : "#b85e15";
    markerDot.style.borderColor = active ? "#dbeafe" : "#fff7ed";
    markerDot.style.boxShadow = active
      ? "0 6px 18px rgba(18,59,112,.45)"
      : "0 2px 8px rgba(15,23,42,.28)";
    const tooltipElement = tooltipRef.current?.getElement();
    if (!tooltipElement) return;

    tooltipElement.style.zIndex = active ? "1000" : "0";
    tooltipElement.style.boxShadow = active
      ? "0 8px 20px rgba(18,59,112,.2)"
      : "0 1px 4px rgba(15,23,42,.12)";
    tooltipElement.style.transition = "box-shadow .2s ease";
  }, [active, label, showLabel]);

  return (
    <Marker
      ref={markerRef}
      position={position}
      icon={listingMarkerIcon}
      title={label}
      alt={label}
      eventHandlers={eventHandlers}
      zIndexOffset={active ? 1000 : 0}
      keyboard
    >
      {showLabel && (
        <Tooltip ref={tooltipRef} permanent direction="top" offset={[0, -8]} opacity={1}>
          <span
            className={`transition-colors duration-200 ${
              active ? "font-bold text-[#123b70]" : "font-medium text-slate-700"
            }`}
          >
            {label}
          </span>
        </Tooltip>
      )}
      {children}
    </Marker>
  );
}
