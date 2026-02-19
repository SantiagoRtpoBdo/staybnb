import { redirect } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { Home, Plus, CalendarDays, DollarSign, Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { formatPrice, formatDate } from "@/lib/utils/format";

export const metadata = {
  title: "Host Dashboard",
  description: "Manage your properties and reservations.",
};

export default async function DashboardPage() {
  const session = await auth();
  if (!session?.user?.id) redirect("/");

  const [properties, reservations, stats] = await Promise.all([
    db.property.findMany({
      where: { hostId: session.user.id },
      include: {
        images: { take: 1, orderBy: { order: "asc" } },
        _count: { select: { reservations: true, reviews: true } },
      },
      orderBy: { createdAt: "desc" },
    }),
    db.reservation.findMany({
      where: {
        property: { hostId: session.user.id },
        status: { in: ["PENDING", "CONFIRMED"] },
      },
      include: {
        user: { select: { name: true, email: true, image: true } },
        property: { select: { title: true } },
      },
      orderBy: { startDate: "asc" },
      take: 10,
    }),
    db.reservation.aggregate({
      where: {
        property: { hostId: session.user.id },
        status: "CONFIRMED",
      },
      _sum: { totalPrice: true },
      _count: true,
    }),
  ]);

  return (
    <div className="mx-auto max-w-screen-xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold sm:text-3xl">Host Dashboard</h1>
          <p className="mt-1 text-muted-foreground">
            Manage your properties, reservations, and earnings.
          </p>
        </div>
        <Link href="/dashboard/properties/new">
          <Button>
            <Plus className="mr-2 h-4 w-4" />
            New property
          </Button>
        </Link>
      </div>

      {/* Stats */}
      <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">
              Total Properties
            </CardTitle>
            <Home className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{properties.length}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">
              Active Bookings
            </CardTitle>
            <CalendarDays className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{reservations.length}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Total Revenue</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {formatPrice(stats._sum.totalPrice || 0)}
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Total Guests</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats._count}</div>
          </CardContent>
        </Card>
      </div>

      {/* Properties */}
      <div className="mt-10">
        <h2 className="text-xl font-semibold">Your Properties</h2>
        {properties.length === 0 ? (
          <Card className="mt-4">
            <CardContent className="flex flex-col items-center justify-center py-12">
              <Home className="h-12 w-12 text-muted-foreground" />
              <h3 className="mt-4 text-lg font-semibold">No properties yet</h3>
              <p className="mt-1 text-muted-foreground">
                Start by listing your first property.
              </p>
              <Link href="/dashboard/properties/new" className="mt-4">
                <Button>
                  <Plus className="mr-2 h-4 w-4" />
                  Create listing
                </Button>
              </Link>
            </CardContent>
          </Card>
        ) : (
          <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {/* eslint-disable-next-line @typescript-eslint/no-explicit-any */}
            {properties.map((property: any) => (
              <Link
                key={property.id}
                href={`/dashboard/properties/${property.id}`}
              >
                <Card className="overflow-hidden transition hover:shadow-md">
                  <div className="relative aspect-video bg-muted">
                    {property.images[0] && (
                      <Image
                        src={property.images[0].url}
                        alt={property.title}
                        fill
                        className="object-cover"
                      />
                    )}
                    <Badge
                      className="absolute right-2 top-2"
                      variant={property.isPublished ? "default" : "secondary"}
                    >
                      {property.isPublished ? "Published" : "Draft"}
                    </Badge>
                  </div>
                  <CardHeader className="pb-2">
                    <CardTitle className="text-base line-clamp-1">
                      {property.title}
                    </CardTitle>
                    <CardDescription>
                      {property.city}, {property.country}
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="flex items-center gap-4 text-sm text-muted-foreground">
                      <span>{formatPrice(property.price)} / night</span>
                      <span>·</span>
                      <span>{property._count.reservations} bookings</span>
                      <span>·</span>
                      <span>{property._count.reviews} reviews</span>
                    </div>
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>
        )}
      </div>

      {/* Upcoming Reservations */}
      <div className="mt-10">
        <h2 className="text-xl font-semibold">Upcoming Reservations</h2>
        {reservations.length === 0 ? (
          <p className="mt-4 text-muted-foreground">
            No upcoming reservations.
          </p>
        ) : (
          <div className="mt-4 space-y-3">
            {/* eslint-disable-next-line @typescript-eslint/no-explicit-any */}
            {reservations.map((reservation: any) => (
              <Card key={reservation.id}>
                <CardContent className="flex items-center justify-between p-4">
                  <div className="flex items-center gap-4">
                    <div>
                      <p className="font-medium">{reservation.user.name}</p>
                      <p className="text-sm text-muted-foreground">
                        {reservation.property.title}
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-medium">
                      {formatDate(reservation.startDate)} –{" "}
                      {formatDate(reservation.endDate)}
                    </p>
                    <p className="text-sm text-muted-foreground">
                      {formatPrice(reservation.totalPrice)} ·{" "}
                      {reservation.nights} nights
                    </p>
                  </div>
                  <Badge
                    variant={
                      reservation.status === "CONFIRMED"
                        ? "default"
                        : "secondary"
                    }
                  >
                    {reservation.status}
                  </Badge>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
