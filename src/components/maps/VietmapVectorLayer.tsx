"use client";

import { useEffect, useRef } from "react";
import L from "leaflet";
import { useMap } from "react-leaflet";
import type {} from "@vietmap/vietmap-gl-leaflet";
import "@vietmap/vietmap-gl-js/dist/vietmap-gl.css";
import type { MapSourceDataEvent } from "@vietmap/vietmap-gl-js";
import { getVietmapVectorStyleUrl } from "@/lib/maps/map-links";

type VietmapVectorLayerProps = {
  onTileError?: () => void;
  onTileLoad?: () => void;
};

export function VietmapVectorLayer({ onTileError, onTileLoad }: VietmapVectorLayerProps) {
  const map = useMap();
  const styleUrl = getVietmapVectorStyleUrl();
  const callbacks = useRef({ onTileError, onTileLoad });

  useEffect(() => {
    callbacks.current = { onTileError, onTileLoad };
  }, [onTileError, onTileLoad]);

  useEffect(() => {
    if (!styleUrl) {
      callbacks.current.onTileError?.();
      return;
    }

    let disposed = false;
    let layer: L.VietmapGL | null = null;
    let glMap: ReturnType<L.VietmapGL["getVietmapMap"]> | null = null;
    const handleSourceData = (event: MapSourceDataEvent) => {
      const tileState = event.tile?.state;
      if (
        event.sourceDataType === "content" &&
        (tileState === "loaded" || tileState === "reloading")
      ) {
        callbacks.current.onTileLoad?.();
      }
    };
    const handleError = () => {
      callbacks.current.onTileError?.();
    };

    const addLayer = async () => {
      try {
        await import("@vietmap/vietmap-gl-leaflet");
        if (disposed) return;

        layer = L.vietmapGL({
          style: styleUrl,
          attributionControl: {
            customAttribution: '<a href="https://maps.vietmap.vn/">© VIETMAP</a>',
          },
        });
        layer.addTo(map);
        glMap = layer.getVietmapMap();
        glMap.on("sourcedata", handleSourceData);
        glMap.on("error", handleError);
      } catch {
        handleError();
      }
    };

    void addLayer();

    return () => {
      disposed = true;
      if (glMap) {
        glMap.off("sourcedata", handleSourceData);
        glMap.off("error", handleError);
      }
      if (layer) map.removeLayer(layer);
    };
  }, [map, styleUrl]);

  return null;
}
