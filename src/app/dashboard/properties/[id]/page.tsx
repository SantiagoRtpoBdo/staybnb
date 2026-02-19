import { notFound, redirect } from "next/navigation";
import Link from "next/link";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import { ImageManager } from "@/components/dashboard/image-manager";
import { formatPrice } from "@/lib/utils/format";

interface PageProps {
  params: Promise<{ id: string }>;
}

export async function generateMetadata({ params }: PageProps) {
  const { id } = await params;
  const property = await db.property.findUnique({
    where: { id },
    select: { title: true },
  });
  return { title: property?.title || "Property" };
}

export default async function PropertyEditPage({ params }: PageProps) {
  const session = await auth();
  if (!session?.user?.id) redirect("/");

  const { id } = await params;

  const property = await db.property.findUnique({
    where: { id },
    include: {
      images: { orderBy: { order: "asc" } },
      _count: { select: { reservations: true, reviews: true } },
    },
  });

  if (!property || property.hostId !== session.user.id) notFound();

  return (
    <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="mb-8 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Link href="/dashboard">
            <Button variant="ghost" size="icon">
              <ArrowLeft className="h-4 w-4" />
            </Button>
          </Link>
          <div>
            <h1 className="text-2xl font-bold">{property.title}</h1>
            <p className="text-sm text-muted-foreground">
              {property.city}, {property.country}
            </p>
          </div>
        </div>
        <Badge variant={property.isPublished ? "default" : "secondary"}>
          {property.isPublished ? "Published" : "Draft"}
        </Badge>
      </div>

      <div className="space-y-8">
        {/* Stats */}
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
          <Card>
            <CardContent className="p-4 text-center">
              <p className="text-2xl font-bold">
                {formatPrice(property.price)}
              </p>
              <p className="text-xs text-muted-foreground">per night</p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4 text-center">
              <p className="text-2xl font-bold">{property.images.length}</p>
              <p className="text-xs text-muted-foreground">images</p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4 text-center">
              <p className="text-2xl font-bold">
                {property._count.reservations}
              </p>
              <p className="text-xs text-muted-foreground">bookings</p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4 text-center">
              <p className="text-2xl font-bold">{property._count.reviews}</p>
              <p className="text-xs text-muted-foreground">reviews</p>
            </CardContent>
          </Card>
        </div>

        {/* Property Details */}
        <Card>
          <CardHeader>
            <CardTitle>Property Details</CardTitle>
            <CardDescription>
              Core information about your listing
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 gap-4 text-sm sm:grid-cols-3">
              <div>
                <span className="font-medium text-muted-foreground">Type</span>
                <p className="mt-1 font-medium">{property.type}</p>
              </div>
              <div>
                <span className="font-medium text-muted-foreground">
                  Guests
                </span>
                <p className="mt-1 font-medium">{property.guests}</p>
              </div>
              <div>
                <span className="font-medium text-muted-foreground">
                  Bedrooms
                </span>
                <p className="mt-1 font-medium">{property.bedrooms}</p>
              </div>
              <div>
                <span className="font-medium text-muted-foreground">Beds</span>
                <p className="mt-1 font-medium">{property.beds}</p>
              </div>
              <div>
                <span className="font-medium text-muted-foreground">
                  Bathrooms
                </span>
                <p className="mt-1 font-medium">{property.bathrooms}</p>
              </div>
              <div>
                <span className="font-medium text-muted-foreground">
                  Cleaning Fee
                </span>
                <p className="mt-1 font-medium">
                  {formatPrice(property.cleaningFee)}
                </p>
              </div>
            </div>
            {property.description && (
              <div className="mt-4">
                <span className="text-sm font-medium text-muted-foreground">
                  Description
                </span>
                <p className="mt-1 text-sm leading-relaxed">
                  {property.description}
                </p>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Image Manager */}
        <ImageManager
          propertyId={property.id}
          initialImages={property.images.map((img) => ({
            id: img.id,
            url: img.url,
            altText: img.altText,
            order: img.order,
          }))}
        />

        {/* Publish/Unpublish */}
        <Card>
          <CardHeader>
            <CardTitle>Listing Status</CardTitle>
            <CardDescription>
              {property.isPublished
                ? "Your property is live and visible to guests."
                : "Publish your property when you're ready for guests to see it."}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form action={`/api/properties/${property.id}`} method="PATCH">
              <Button
                type="submit"
                variant={property.isPublished ? "destructive" : "default"}
                formAction={async () => {
                  "use server";
                  await db.property.update({
                    where: { id: property.id },
                    data: { isPublished: !property.isPublished },
                  });
                  redirect(`/dashboard/properties/${property.id}`);
                }}
              >
                {property.isPublished ? "Unpublish" : "Publish listing"}
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
