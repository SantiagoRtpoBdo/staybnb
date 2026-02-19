import { notFound } from "next/navigation";
import Image from "next/image";
import { db } from "@/lib/db";
import { Star, MapPin, Users, Bed, Bath } from "lucide-react";
import { Separator } from "@/components/ui/separator";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { pluralize, getInitials, formatRating } from "@/lib/utils/format";
import { AMENITIES } from "@/config/constants";
import { ReservationForm } from "./reservation-form";
import { PropertyReviews } from "./property-reviews";
import { PropertyMapWrapper } from "./property-map-wrapper";
import type { Metadata } from "next";

interface PropertyPageProps {
  params: Promise<{ id: string }>;
}

export async function generateMetadata({
  params,
}: PropertyPageProps): Promise<Metadata> {
  const { id } = await params;
  const property = await db.property.findUnique({
    where: { id },
    select: { title: true, description: true, city: true, country: true },
  });

  if (!property) return { title: "Property Not Found" };

  return {
    title: `${property.title} — ${property.city}, ${property.country}`,
    description: property.description.slice(0, 160),
  };
}

export default async function PropertyPage({ params }: PropertyPageProps) {
  const { id } = await params;

  const property = await db.property.findUnique({
    where: { id, isPublished: true },
    include: {
      host: {
        select: { id: true, name: true, image: true, createdAt: true },
      },
      images: { orderBy: { order: "asc" } },
      reviews: {
        include: {
          user: { select: { id: true, name: true, image: true } },
        },
        orderBy: { createdAt: "desc" },
      },
      _count: {
        select: { reviews: true, reservations: true },
      },
    },
  });

  if (!property) notFound();

  const avgRating =
    property.reviews.length > 0
      ? property.reviews.reduce(
          (acc: number, r: { rating: number }) => acc + r.rating,
          0,
        ) / property.reviews.length
      : 0;

  const amenityDetails = property.amenities
    .map((slug: string) => AMENITIES.find((a) => a.value === slug))
    .filter(Boolean);

  return (
    <div className="mx-auto max-w-screen-xl px-4 py-8 sm:px-6 lg:px-8">
      {/* Title */}
      <div className="mb-6">
        <h1 className="text-2xl font-bold sm:text-3xl">{property.title}</h1>
        <div className="mt-2 flex flex-wrap items-center gap-3 text-sm text-muted-foreground">
          {avgRating > 0 && (
            <span className="flex items-center gap-1 font-medium text-foreground">
              <Star className="h-4 w-4 fill-current" />
              {formatRating(avgRating)}
              <span className="text-muted-foreground">
                ({pluralize(property._count.reviews, "review")})
              </span>
            </span>
          )}
          <span className="flex items-center gap-1">
            <MapPin className="h-4 w-4" />
            {property.city}, {property.country}
          </span>
        </div>
      </div>

      {/* Image Gallery */}
      <div className="grid gap-2 overflow-hidden rounded-xl sm:grid-cols-2 lg:grid-cols-4 lg:grid-rows-2">
        {property.images
          .slice(0, 5)
          .map(
            (
              image: { id: string; url: string; altText: string | null },
              idx: number,
            ) => (
              <div
                key={image.id}
                className={`relative aspect-[4/3] ${
                  idx === 0
                    ? "sm:col-span-2 sm:row-span-2 sm:aspect-square"
                    : ""
                }`}
              >
                <Image
                  src={image.url}
                  alt={image.altText || property.title}
                  fill
                  className="object-cover"
                  sizes={idx === 0 ? "50vw" : "25vw"}
                  priority={idx === 0}
                />
              </div>
            ),
          )}
      </div>

      {/* Content Grid */}
      <div className="mt-8 grid gap-8 lg:grid-cols-3">
        {/* Left: Details */}
        <div className="lg:col-span-2 space-y-8">
          {/* Host info */}
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-xl font-semibold">
                Hosted by {property.host.name}
              </h2>
              <div className="mt-1 flex items-center gap-4 text-sm text-muted-foreground">
                <span className="flex items-center gap-1">
                  <Users className="h-4 w-4" />
                  {pluralize(property.guests, "guest")}
                </span>
                <span className="flex items-center gap-1">
                  <Bed className="h-4 w-4" />
                  {pluralize(property.bedrooms, "bedroom")}
                </span>
                <span className="flex items-center gap-1">
                  <Bed className="h-4 w-4" />
                  {pluralize(property.beds, "bed")}
                </span>
                <span className="flex items-center gap-1">
                  <Bath className="h-4 w-4" />
                  {pluralize(property.bathrooms, "bathroom")}
                </span>
              </div>
            </div>
            <Avatar className="h-14 w-14">
              {property.host.image && <AvatarImage src={property.host.image} />}
              <AvatarFallback>
                {property.host.name ? getInitials(property.host.name) : "H"}
              </AvatarFallback>
            </Avatar>
          </div>

          <Separator />

          {/* Description */}
          <div>
            <h3 className="text-lg font-semibold mb-3">About this property</h3>
            <p className="whitespace-pre-line text-muted-foreground leading-relaxed">
              {property.description}
            </p>
          </div>

          <Separator />

          {/* Amenities */}
          {amenityDetails.length > 0 && (
            <div>
              <h3 className="text-lg font-semibold mb-4">
                What this place offers
              </h3>
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                {amenityDetails.map(
                  (amenity: { value: string; label: string } | undefined) =>
                    amenity ? (
                      <div
                        key={amenity.value}
                        className="flex items-center gap-3 rounded-lg border p-3"
                      >
                        <span className="text-sm font-medium">
                          {amenity.label}
                        </span>
                      </div>
                    ) : null,
                )}
              </div>
            </div>
          )}

          <Separator />

          {/* Reviews */}
          <PropertyReviews
            reviews={property.reviews.map(
              (r: {
                id: string;
                rating: number;
                comment: string;
                createdAt: Date;
                updatedAt: Date;
                user: { id: string; name: string | null; image: string | null };
              }) => ({
                ...r,
                createdAt: r.createdAt.toISOString(),
                updatedAt: r.updatedAt.toISOString(),
              }),
            )}
            averageRating={avgRating}
            totalReviews={property._count.reviews}
          />
        </div>

        {/* Right: Reservation */}
        <div className="lg:col-span-1">
          <div className="sticky top-24">
            <ReservationForm
              propertyId={property.id}
              price={property.price}
              cleaningFee={property.cleaningFee}
              maxGuests={property.guests}
            />
          </div>
        </div>
      </div>

      {/* Location Map */}
      {property.latitude !== 0 && property.longitude !== 0 && (
        <div className="mt-12">
          <h3 className="mb-4 text-lg font-semibold">Where you&apos;ll be</h3>
          <p className="mb-4 text-muted-foreground">
            {property.city}, {property.country}
          </p>
          <PropertyMapWrapper
            latitude={property.latitude}
            longitude={property.longitude}
            title={property.title}
            price={property.price}
          />
        </div>
      )}
    </div>
  );
}
