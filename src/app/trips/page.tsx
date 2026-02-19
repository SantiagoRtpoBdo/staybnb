import { redirect } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { formatPrice, formatDateRange } from "@/lib/utils/format";
import { Plane } from "lucide-react";

export const metadata = {
  title: "My Trips",
  description: "View your booking history.",
};

const statusColors: Record<
  string,
  "default" | "secondary" | "destructive" | "outline"
> = {
  PENDING: "outline",
  CONFIRMED: "default",
  CANCELLED: "destructive",
  COMPLETED: "secondary",
  REFUNDED: "destructive",
};

export default async function TripsPage() {
  const session = await auth();
  if (!session?.user?.id) redirect("/");

  const reservations = await db.reservation.findMany({
    where: { userId: session.user.id },
    include: {
      property: {
        include: {
          images: { take: 1, orderBy: { order: "asc" } },
          host: { select: { name: true } },
        },
      },
    },
    orderBy: { createdAt: "desc" },
  });

  return (
    <div className="mx-auto max-w-screen-xl px-4 py-8 sm:px-6 lg:px-8">
      <h1 className="text-2xl font-bold sm:text-3xl">My Trips</h1>
      <p className="mt-1 text-muted-foreground">
        View and manage your reservations.
      </p>

      {reservations.length === 0 ? (
        <div className="mt-12 flex flex-col items-center justify-center py-12">
          <Plane
            className="h-16 w-16 text-muted-foreground"
            strokeWidth={1.5}
          />
          <h3 className="mt-4 text-xl font-semibold">No trips yet</h3>
          <p className="mt-2 text-muted-foreground">
            When you book a property, it will appear here.
          </p>
          <Link href="/properties" className="mt-4">
            <button className="rounded-lg bg-primary px-6 py-2 text-sm font-medium text-primary-foreground">
              Browse properties
            </button>
          </Link>
        </div>
      ) : (
        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {/* eslint-disable-next-line @typescript-eslint/no-explicit-any */}
          {reservations.map((reservation: any) => (
            <Link
              key={reservation.id}
              href={`/properties/${reservation.propertyId}`}
            >
              <Card className="overflow-hidden transition hover:shadow-md">
                <div className="relative aspect-video bg-muted">
                  {reservation.property.images[0] && (
                    <Image
                      src={reservation.property.images[0].url}
                      alt={reservation.property.title}
                      fill
                      className="object-cover"
                    />
                  )}
                  <Badge
                    className="absolute right-2 top-2"
                    variant={statusColors[reservation.status] || "secondary"}
                  >
                    {reservation.status}
                  </Badge>
                </div>
                <CardContent className="p-4">
                  <h3 className="font-semibold line-clamp-1">
                    {reservation.property.title}
                  </h3>
                  <p className="text-sm text-muted-foreground">
                    Hosted by {reservation.property.host.name}
                  </p>
                  <p className="mt-2 text-sm">
                    {formatDateRange(
                      reservation.startDate,
                      reservation.endDate,
                    )}
                  </p>
                  <div className="mt-2 flex items-center justify-between">
                    <span className="text-sm font-medium">
                      {formatPrice(reservation.totalPrice)}
                    </span>
                    <span className="text-sm text-muted-foreground">
                      {reservation.nights} night
                      {reservation.nights > 1 ? "s" : ""}
                    </span>
                  </div>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
