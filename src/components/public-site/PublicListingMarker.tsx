"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { Marker, Popup } from "trackasia-gl";
import { useTrackAsiaMap } from "@/components/maps/TrackAsiaCanvas";

export function PublicListingMarker({
  position: [longitude, latitude],
  label,
  visibleLabel = label,
  active = false,
  showLabel = true,
  onMouseEnter,
  onMouseLeave,
  onSelect,
  children,
}: {
  position: [number, number];
  label: string;
  visibleLabel?: string;
  active?: boolean;
  showLabel?: boolean;
  onMouseEnter?: (popup: Popup) => void;
  onMouseLeave?: (popup: Popup) => void;
  onSelect?: () => void;
  children?: ReactNode;
}) {
  const map = useTrackAsiaMap();
  const [element] = useState(() => document.createElement("div"));
  const [content] = useState(() => document.createElement("div"));
  const [popup] = useState(() => new Popup({ offset: 14, className: "z-[3]" }));

  const markerRef = useRef<Marker | null>(null);

  useEffect(() => {
    const marker = new Marker({ element }).setLngLat([longitude, latitude]).addTo(map);
    markerRef.current = marker;
    // Attach the portal only to the committed popup so Strict Mode cannot move it.
    popup.setDOMContent(content).setLngLat([longitude, latitude]);
    return () => {
      popup.remove();
      marker.remove();
      markerRef.current = null;
    };
  }, [content, element, latitude, longitude, map, popup]);

  useEffect(() => {
    markerRef.current?.getElement().style.setProperty("z-index", active ? "2" : "1");
  }, [active, latitude, longitude, map]);

  return (
    <>
      {createPortal(
        <button
          type="button"
          title={label}
          aria-label={
            showLabel && visibleLabel !== label ? `${label}, ${visibleLabel}` : label
          }
          data-listing-marker-dot
          className={`relative block size-5 rounded-full border-[3px] shadow-md ${active ? "border-blue-100 bg-[#123b70]" : "border-orange-50 bg-[#b85e15]"}`}
          onMouseEnter={() => {
            if (!onMouseEnter) return;
            onMouseEnter(popup);
            if (!popup.isOpen()) popup.addTo(map);
          }}
          onMouseLeave={() => onMouseLeave?.(popup)}
          onClick={(event) => {
            event.stopPropagation();
            onSelect?.();
            popup.addTo(map);
          }}
        >
          {showLabel && (
            <span className="pointer-events-none absolute bottom-full left-1/2 mb-2 -translate-x-1/2 rounded bg-white px-2 py-1 text-xs font-semibold whitespace-nowrap text-slate-700 shadow">
              {visibleLabel}
            </span>
          )}
        </button>,
        element,
      )}
      {createPortal(children, content)}
    </>
  );
}
