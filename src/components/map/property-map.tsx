"use client";

import { useEffect, useRef, useCallback, useState } from "react";
import { useMapStore } from "@/stores";
import { formatPrice } from "@/lib/utils/format";
import { Loader2 } from "lucide-react";
import type { MapMarker } from "@/types";

interface PropertyMapProps {
  markers: MapMarker[];
  onMarkerClick?: (propertyId: string) => void;
  className?: string;
  interactive?: boolean;
}

const MAPBOX_TOKEN = process.env.NEXT_PUBLIC_MAPBOX_TOKEN;

export function PropertyMap({
  markers,
  onMarkerClick,
  className = "",
  interactive = true,
}: PropertyMapProps) {
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<mapboxgl.Map | null>(null);
  const markersRef = useRef<mapboxgl.Marker[]>([]);
  const { center, zoom, setCenter, setZoom, selectedPropertyId } =
    useMapStore();
  const [isLoaded, setIsLoaded] = useState(false);
  const [mapboxgl, setMapboxgl] = useState<typeof import("mapbox-gl") | null>(
    null,
  );

  // Dynamically import mapbox-gl (only client-side)
  useEffect(() => {
    import("mapbox-gl").then((mod) => {
      setMapboxgl(mod);
    });
  }, []);

  // Initialize map
  useEffect(() => {
    if (!mapboxgl || !mapContainerRef.current || !MAPBOX_TOKEN) return;
    if (mapRef.current) return; // already initialized

    const map = new mapboxgl.Map({
      container: mapContainerRef.current,
      style: "mapbox://styles/mapbox/light-v11",
      center: center,
      zoom: zoom,
      interactive,
      attributionControl: false,
      accessToken: MAPBOX_TOKEN,
    });

    map.addControl(
      new mapboxgl.AttributionControl({ compact: true }),
      "bottom-left",
    );

    if (interactive) {
      map.addControl(new mapboxgl.NavigationControl(), "top-right");
    }

    map.on("moveend", () => {
      const c = map.getCenter();
      setCenter([c.lng, c.lat]);
      setZoom(map.getZoom());
    });

    map.on("load", () => {
      setIsLoaded(true);
    });

    mapRef.current = map;

    return () => {
      map.remove();
      mapRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mapboxgl]);

  // Create custom price markers
  const createMarkerElement = useCallback(
    (marker: MapMarker, isSelected: boolean) => {
      const el = document.createElement("button");
      el.className = `staybnb-marker ${isSelected ? "staybnb-marker--selected" : ""}`;
      el.innerHTML = `<span>${formatPrice(marker.price)}</span>`;
      el.style.cssText = `
      background: ${isSelected ? "var(--primary, #000)" : "#fff"};
      color: ${isSelected ? "#fff" : "#000"};
      border: 2px solid ${isSelected ? "var(--primary, #000)" : "#ddd"};
      border-radius: 9999px;
      padding: 4px 10px;
      font-size: 12px;
      font-weight: 600;
      cursor: pointer;
      white-space: nowrap;
      box-shadow: 0 2px 6px rgba(0,0,0,0.15);
      transition: all 0.15s ease;
      transform: ${isSelected ? "scale(1.1)" : "scale(1)"};
      z-index: ${isSelected ? "10" : "1"};
    `;
      return el;
    },
    [],
  );

  // Update markers when data changes
  useEffect(() => {
    if (!mapRef.current || !mapboxgl || !isLoaded) return;

    // Clear existing markers
    markersRef.current.forEach((m) => m.remove());
    markersRef.current = [];

    markers.forEach((markerData) => {
      const el = createMarkerElement(
        markerData,
        markerData.id === selectedPropertyId,
      );

      el.addEventListener("click", (e) => {
        e.stopPropagation();
        onMarkerClick?.(markerData.id);
      });

      const mapMarker = new mapboxgl.Marker({ element: el })
        .setLngLat([markerData.longitude, markerData.latitude])
        .addTo(mapRef.current!);

      markersRef.current.push(mapMarker);
    });
  }, [
    markers,
    selectedPropertyId,
    mapboxgl,
    isLoaded,
    createMarkerElement,
    onMarkerClick,
  ]);

  // Fit bounds to markers
  useEffect(() => {
    if (!mapRef.current || !mapboxgl || !isLoaded || markers.length === 0)
      return;

    const bounds = new mapboxgl.LngLatBounds();
    markers.forEach((m) => bounds.extend([m.longitude, m.latitude]));

    if (markers.length === 1) {
      mapRef.current.flyTo({
        center: [markers[0].longitude, markers[0].latitude],
        zoom: 14,
        duration: 1000,
      });
    } else {
      mapRef.current.fitBounds(bounds, {
        padding: 50,
        maxZoom: 15,
        duration: 1000,
      });
    }
    // Only run when markers change, not on every render
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [markers, mapboxgl, isLoaded]);

  if (!MAPBOX_TOKEN) {
    return (
      <div
        className={`flex items-center justify-center bg-muted rounded-xl ${className}`}
      >
        <p className="text-sm text-muted-foreground">
          Map unavailable — set NEXT_PUBLIC_MAPBOX_TOKEN
        </p>
      </div>
    );
  }

  return (
    <div className={`relative overflow-hidden rounded-xl ${className}`}>
      <div ref={mapContainerRef} className="h-full w-full" />
      {!isLoaded && (
        <div className="absolute inset-0 flex items-center justify-center bg-muted/80">
          <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
        </div>
      )}
    </div>
  );
}
