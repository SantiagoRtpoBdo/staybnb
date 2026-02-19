import { db } from "@/lib/db";
import { PropertyCard } from "@/components/shared/property-card";
import type { PropertyCard as PropertyCardType } from "@/types";
import { DEFAULT_PAGE_SIZE } from "@/config/constants";
import { Home } from "lucide-react";

interface PropertyGridProps {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

export async function PropertyGrid({ searchParams }: PropertyGridProps) {
  const params = await searchParams;
  const page = Number(params.page) || 1;
  const limit = Number(params.limit) || DEFAULT_PAGE_SIZE;
  const skip = (page - 1) * limit;

  // Build where clause from search params
  const where: Record<string, unknown> = {
    isPublished: true,
  };

  if (params.type && typeof params.type === "string") {
    where.type = params.type;
  }

  if (params.country && typeof params.country === "string") {
    where.country = { contains: params.country, mode: "insensitive" };
  }

  if (params.city && typeof params.city === "string") {
    where.city = { contains: params.city, mode: "insensitive" };
  }

  if (params.guests) {
    where.guests = { gte: Number(params.guests) };
  }

  if (params.bedrooms) {
    where.bedrooms = { gte: Number(params.bedrooms) };
  }

  if (params.bathrooms) {
    where.bathrooms = { gte: Number(params.bathrooms) };
  }

  if (params.minPrice || params.maxPrice) {
    where.price = {
      ...(params.minPrice ? { gte: Number(params.minPrice) } : {}),
      ...(params.maxPrice ? { lte: Number(params.maxPrice) } : {}),
    };
  }

  // Date range filter — exclude properties with conflicting reservations
  if (params.startDate && params.endDate) {
    where.reservations = {
      none: {
        AND: [
          { startDate: { lt: new Date(params.endDate as string) } },
          { endDate: { gt: new Date(params.startDate as string) } },
          { status: { in: ["PENDING", "CONFIRMED"] } },
        ],
      },
    };
  }

  // Sort
  let orderBy: Record<string, unknown> = { createdAt: "desc" };
  if (params.sortBy === "price_asc") orderBy = { price: "asc" };
  if (params.sortBy === "price_desc") orderBy = { price: "desc" };
  if (params.sortBy === "newest") orderBy = { createdAt: "desc" };
  if (params.sortBy === "rating") orderBy = { reviews: { _count: "desc" } };

  const [properties, total] = await Promise.all([
    db.property.findMany({
      where,
      include: {
        images: {
          select: { id: true, url: true, altText: true },
          orderBy: { order: "asc" },
          take: 5,
        },
        _count: {
          select: { reviews: true },
        },
        reviews: {
          select: { rating: true },
        },
      },
      orderBy,
      skip,
      take: limit,
    }),
    db.property.count({ where }),
  ]);

  const totalPages = Math.ceil(total / limit);

  // Transform to card type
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

  if (propertyCards.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-20">
        <Home className="h-16 w-16 text-muted-foreground" strokeWidth={1.5} />
        <h3 className="mt-4 text-xl font-semibold">No properties found</h3>
        <p className="mt-2 text-muted-foreground">
          Try adjusting your filters or search for a different location.
        </p>
      </div>
    );
  }

  return (
    <div>
      <div className="mb-4 flex items-center justify-between">
        <p className="text-sm text-muted-foreground">
          Showing {skip + 1}–{Math.min(skip + limit, total)} of {total}{" "}
          properties
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {propertyCards.map((property) => (
          <PropertyCard key={property.id} property={property} />
        ))}
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="mt-8 flex items-center justify-center gap-2">
          {Array.from({ length: totalPages }, (_, i) => i + 1).map(
            (pageNum) => (
              <a
                key={pageNum}
                href={`/properties?${new URLSearchParams({
                  ...(params as Record<string, string>),
                  page: String(pageNum),
                }).toString()}`}
                className={`flex h-10 w-10 items-center justify-center rounded-lg text-sm font-medium transition ${
                  pageNum === page
                    ? "bg-primary text-primary-foreground"
                    : "border hover:bg-muted"
                }`}
              >
                {pageNum}
              </a>
            ),
          )}
        </div>
      )}
    </div>
  );
}
