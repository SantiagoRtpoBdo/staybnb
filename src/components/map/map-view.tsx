"use client";

import { useRouter } from "next/navigation";
import { PropertyMap } from "@/components/map/property-map";
import { PropertyCard } from "@/components/shared/property-card";
import { useMapStore } from "@/stores";
import type { PropertyCard as PropertyCardType, MapMarker } from "@/types";

interface MapViewProps {
  properties: PropertyCardType[];
}

export function MapView({ properties }: MapViewProps) {
  const router = useRouter();
  const { selectedPropertyId, setSelectedProperty } = useMapStore();

  const markers: MapMarker[] = properties
    .filter((p) => p.latitude && p.longitude)
    .map((p) => ({
      id: p.id,
      latitude: p.latitude,
      longitude: p.longitude,
      price: p.price,
      title: p.title,
    }));

  const handleMarkerClick = (propertyId: string) => {
    setSelectedProperty(propertyId);
    // Scroll the property list to the selected card
    const el = document.getElementById(`property-${propertyId}`);
    el?.scrollIntoView({ behavior: "smooth", block: "center" });
  };

  const handleCardClick = (propertyId: string) => {
    router.push(`/properties/${propertyId}`);
  };

  const selectedProperty = properties.find((p) => p.id === selectedPropertyId);

  return (
    <div className="flex h-[calc(100vh-5rem)] gap-0 overflow-hidden">
      {/* Property List — scrollable sidebar */}
      <div className="w-full overflow-y-auto p-4 lg:w-[480px] xl:w-[560px]">
        <p className="mb-4 text-sm text-muted-foreground">
          {properties.length} properties on the map
        </p>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-1">
          {properties.map((property) => (
            <div
              key={property.id}
              id={`property-${property.id}`}
              className={`cursor-pointer transition-all ${
                selectedPropertyId === property.id
                  ? "ring-2 ring-primary rounded-xl"
                  : ""
              }`}
              onClick={() => handleCardClick(property.id)}
              onMouseEnter={() => setSelectedProperty(property.id)}
              onMouseLeave={() => setSelectedProperty(null)}
            >
              <PropertyCard property={property} />
            </div>
          ))}
        </div>
      </div>

      {/* Map */}
      <div className="hidden flex-1 lg:block">
        <PropertyMap
          markers={markers}
          onMarkerClick={handleMarkerClick}
          className="h-full"
        />
        {/* Selected property popup */}
        {selectedProperty && (
          <div className="absolute bottom-6 left-1/2 z-20 w-72 -translate-x-1/2">
            <div
              className="cursor-pointer"
              onClick={() => handleCardClick(selectedProperty.id)}
            >
              <PropertyCard property={selectedProperty} />
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
