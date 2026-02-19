import { Suspense } from "react";
import { db } from "@/lib/db";
import { MapView } from "@/components/map/map-view";
import type { PropertyCard as PropertyCardType } from "@/types";
import { Loader2 } from "lucide-react";
import "mapbox-gl/dist/mapbox-gl.css";

export const metadata = {
  title: "Map View",
  description: "Explore properties on an interactive map.",
};

export const dynamic = "force-dynamic";

async function MapContent() {
  const properties = await db.property.findMany({
    where: {
      isPublished: true,
      latitude: { not: 0 },
      longitude: { not: 0 },
    },
    include: {
      images: {
        select: { id: true, url: true, altText: true },
        orderBy: { order: "asc" },
        take: 5,
      },
      _count: { select: { reviews: true } },
      reviews: { select: { rating: true } },
    },
    take: 100,
    orderBy: { createdAt: "desc" },
  });

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const propertyCards: PropertyCardType[] = properties.map((p: any) => ({
    id: p.id,
    title: p.title,
    price: p.price,
    country: p.country,
    city: p.city,
    type: p.type,
    guests: p.guests,
    bedrooms: p.bedrooms,
    beds: p.beds,
    bathrooms: p.bathrooms,
    latitude: p.latitude,
    longitude: p.longitude,
    images: p.images,
    _count: { reviews: p._count.reviews },
    _avg: {
      rating:
        p.reviews.length > 0
          ? p.reviews.reduce(
              (acc: number, r: { rating: number }) => acc + r.rating,
              0,
            ) / p.reviews.length
          : null,
    },
  }));

  return <MapView properties={propertyCards} />;
}

export default function MapPage() {
  return (
    <Suspense
      fallback={
        <div className="flex h-[calc(100vh-5rem)] items-center justify-center">
          <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
        </div>
      }
    >
      <MapContent />
    </Suspense>
  );
}
