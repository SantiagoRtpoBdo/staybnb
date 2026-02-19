"use client";

import { PropertyMap } from "@/components/map/property-map";
import type { MapMarker } from "@/types";
import "mapbox-gl/dist/mapbox-gl.css";

interface PropertyMapWrapperProps {
  latitude: number;
  longitude: number;
  title: string;
  price: number;
}

export function PropertyMapWrapper({
  latitude,
  longitude,
  title,
  price,
}: PropertyMapWrapperProps) {
  const markers: MapMarker[] = [
    {
      id: "current",
      latitude,
      longitude,
      price,
      title,
    },
  ];

  return (
    <PropertyMap markers={markers} className="h-[400px]" interactive={false} />
  );
}
