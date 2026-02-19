import { redirect } from "next/navigation";
import Link from "next/link";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { PropertyCard } from "@/components/shared/property-card";
import type { PropertyCard as PropertyCardType } from "@/types";
import { Heart } from "lucide-react";

export const metadata = {
  title: "Favorites",
  description: "Your saved properties.",
};

export default async function FavoritesPage() {
  const session = await auth();
  if (!session?.user?.id) redirect("/");

  const favorites = await db.favorite.findMany({
    where: { userId: session.user.id },
    include: {
      property: {
        include: {
          images: {
            select: { id: true, url: true, altText: true },
            take: 5,
            orderBy: { order: "asc" },
          },
          reviews: { select: { rating: true } },
          _count: { select: { reviews: true } },
        },
      },
    },
    orderBy: { createdAt: "desc" },
  });

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const propertyCards: PropertyCardType[] = favorites.map((f: any) => ({
    id: f.property.id,
    title: f.property.title,
    price: f.property.price,
    country: f.property.country,
    city: f.property.city,
    type: f.property.type,
    guests: f.property.guests,
    bedrooms: f.property.bedrooms,
    beds: f.property.beds,
    bathrooms: f.property.bathrooms,
    latitude: f.property.latitude,
    longitude: f.property.longitude,
    images: f.property.images,
    _count: { reviews: f.property._count.reviews },
    _avg: {
      rating:
        f.property.reviews.length > 0
          ? f.property.reviews.reduce(
              (acc: number, r: { rating: number }) => acc + r.rating,
              0,
            ) / f.property.reviews.length
          : null,
    },
    isFavorited: true,
  }));

  return (
    <div className="mx-auto max-w-screen-2xl px-4 py-8 sm:px-6 lg:px-8">
      <h1 className="text-2xl font-bold sm:text-3xl">Favorites</h1>
      <p className="mt-1 text-muted-foreground">
        Properties you&apos;ve saved for later.
      </p>

      {propertyCards.length === 0 ? (
        <div className="mt-12 flex flex-col items-center justify-center py-12">
          <Heart
            className="h-16 w-16 text-muted-foreground"
            strokeWidth={1.5}
          />
          <h3 className="mt-4 text-xl font-semibold">No favorites yet</h3>
          <p className="mt-2 text-muted-foreground">
            Start exploring and save properties you love.
          </p>
          <Link href="/properties" className="mt-4">
            <button className="rounded-lg bg-primary px-6 py-2 text-sm font-medium text-primary-foreground">
              Explore properties
            </button>
          </Link>
        </div>
      ) : (
        <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {propertyCards.map((property) => (
            <PropertyCard key={property.id} property={property} />
          ))}
        </div>
      )}
    </div>
  );
}
