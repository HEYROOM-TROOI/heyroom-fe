"use client";

import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import { Map as TrackAsiaMap, NavigationControl, type MapOptions } from "trackasia-gl";
import { getTrackAsiaStyleUrl } from "@/lib/maps/map-links";
import "trackasia-gl/dist/trackasia-gl.css";

const MapContext = createContext<TrackAsiaMap | null>(null);

export function useTrackAsiaMap() {
  const map = useContext(MapContext);
  if (!map) throw new Error("A TrackAsia map is required");
  return map;
}

export function TrackAsiaCanvas({
  options,
  unavailableLabel,
  className,
  children,
}: {
  options: Omit<MapOptions, "container" | "style">;
  unavailableLabel: string;
  className: string;
  children?: ReactNode;
}) {
  const container = useRef<HTMLDivElement>(null);
  const [initialOptions] = useState(options);
  const [map, setMap] = useState<TrackAsiaMap | null>(null);
  const style = getTrackAsiaStyleUrl();
  const [unavailable, setUnavailable] = useState(!style);

  useEffect(() => {
    if (!container.current || !style) return;
    let instance: TrackAsiaMap;
    try {
      instance = new TrackAsiaMap({
        ...initialOptions,
        container: container.current,
        style,
      });
    } catch {
      const timer = window.setTimeout(() => setUnavailable(true), 0);
      return () => window.clearTimeout(timer);
    }

    instance.addControl(new NavigationControl());
    const observer = new ResizeObserver(() => instance.resize());
    observer.observe(container.current);
    instance.on("load", () => {
      setMap(instance);
      setUnavailable(false);
    });
    instance.on("error", () => setUnavailable(true));
    instance.on("idle", () => {
      if (instance.isStyleLoaded() && instance.areTilesLoaded()) setUnavailable(false);
    });

    return () => {
      observer.disconnect();
      instance.remove();
    };
  }, [initialOptions, style]);

  return (
    <>
      <div ref={container} className={className} />
      {map && <MapContext.Provider value={map}>{children}</MapContext.Provider>}
      {unavailable && (
        <div
          className="pointer-events-none absolute inset-x-3 top-3 z-10 rounded-md bg-white/95 px-3 py-2 text-center text-xs text-amber-800 shadow"
          role="status"
        >
          {unavailableLabel}
        </div>
      )}
    </>
  );
}
