"use client";

import Image from "next/image";
import Link from "next/link";
import { Heart, Star } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { formatPrice } from "@/lib/utils/format";
import type { PropertyCard as PropertyCardType } from "@/types";
import { cn } from "@/lib/utils";
import { useState } from "react";

interface PropertyCardProps {
  property: PropertyCardType;
  onFavoriteToggle?: (id: string) => void;
}

export function PropertyCard({
  property,
  onFavoriteToggle,
}: PropertyCardProps) {
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [isFavorited, setIsFavorited] = useState(property.isFavorited ?? false);

  const images = property.images;
  const hasMultipleImages = images.length > 1;

  const handleFavorite = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsFavorited(!isFavorited);
    onFavoriteToggle?.(property.id);
  };

  const nextImage = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setCurrentImageIndex((prev) => (prev + 1) % images.length);
  };

  const prevImage = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setCurrentImageIndex((prev) => (prev - 1 + images.length) % images.length);
  };

  return (
    <Link href={`/properties/${property.id}`} className="group block">
      <div className="relative aspect-[4/3] overflow-hidden rounded-xl">
        {/* Image */}
        {images.length > 0 ? (
          <Image
            src={images[currentImageIndex]?.url ?? "/placeholder.jpg"}
            alt={images[currentImageIndex]?.altText ?? property.title}
            fill
            className="object-cover transition-transform duration-300 group-hover:scale-105"
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
          />
        ) : (
          <div className="flex h-full items-center justify-center bg-muted">
            <span className="text-muted-foreground">No image</span>
          </div>
        )}

        {/* Image navigation dots */}
        {hasMultipleImages && (
          <>
            <button
              onClick={prevImage}
              className="absolute left-2 top-1/2 -translate-y-1/2 rounded-full bg-white/80 p-1 opacity-0 shadow transition group-hover:opacity-100 hover:bg-white"
            >
              <svg
                className="h-4 w-4"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M15 19l-7-7 7-7"
                />
              </svg>
            </button>
            <button
              onClick={nextImage}
              className="absolute right-2 top-1/2 -translate-y-1/2 rounded-full bg-white/80 p-1 opacity-0 shadow transition group-hover:opacity-100 hover:bg-white"
            >
              <svg
                className="h-4 w-4"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M9 5l7 7-7 7"
                />
              </svg>
            </button>

            {/* Dots */}
            <div className="absolute bottom-2 left-1/2 flex -translate-x-1/2 gap-1">
              {images.slice(0, 5).map((_, idx) => (
                <span
                  key={idx}
                  className={cn(
                    "h-1.5 w-1.5 rounded-full transition",
                    idx === currentImageIndex ? "bg-white" : "bg-white/50",
                  )}
                />
              ))}
            </div>
          </>
        )}

        {/* Favorite Button */}
        <Button
          variant="ghost"
          size="icon"
          className="absolute right-2 top-2 h-8 w-8 rounded-full bg-white/20 backdrop-blur-sm hover:bg-white/40"
          onClick={handleFavorite}
        >
          <Heart
            className={cn(
              "h-4 w-4 transition",
              isFavorited ? "fill-red-500 text-red-500" : "text-white",
            )}
          />
        </Button>

        {/* Property Type Badge */}
        <Badge
          variant="secondary"
          className="absolute left-2 top-2 bg-white/80 text-xs backdrop-blur-sm"
        >
          {property.type.charAt(0) + property.type.slice(1).toLowerCase()}
        </Badge>
      </div>

      {/* Info */}
      <div className="mt-3 space-y-1">
        <div className="flex items-start justify-between gap-2">
          <h3 className="font-semibold leading-tight line-clamp-1">
            {property.city}, {property.country}
          </h3>
          {property._avg?.rating && (
            <div className="flex shrink-0 items-center gap-1">
              <Star className="h-3.5 w-3.5 fill-current" />
              <span className="text-sm font-medium">
                {property._avg.rating.toFixed(1)}
              </span>
            </div>
          )}
        </div>
        <p className="text-sm text-muted-foreground line-clamp-1">
          {property.title}
        </p>
        <p className="text-sm text-muted-foreground">
          {property.guests} guests · {property.bedrooms} bedrooms ·{" "}
          {property.beds} beds
        </p>
        <p className="mt-1">
          <span className="font-semibold">{formatPrice(property.price)}</span>
          <span className="text-muted-foreground"> / night</span>
        </p>
      </div>
    </Link>
  );
}
