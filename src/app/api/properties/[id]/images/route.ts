import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";

interface RouteParams {
  params: Promise<{ id: string }>;
}

export async function POST(request: Request, { params }: RouteParams) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id: propertyId } = await params;

    const property = await db.property.findUnique({
      where: { id: propertyId },
    });

    if (!property || property.hostId !== session.user.id) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const { images } = await request.json();

    if (!Array.isArray(images) || images.length === 0) {
      return NextResponse.json(
        { error: "No images provided" },
        { status: 400 },
      );
    }

    const created = await db.propertyImage.createMany({
      data: images.map(
        (img: {
          url: string;
          key?: string;
          altText?: string;
          order?: number;
        }) => ({
          propertyId,
          url: img.url,
          key: img.key || img.url.split("/").pop() || img.url,
          altText: img.altText || null,
          order: img.order ?? 0,
        }),
      ),
    });

    const allImages = await db.propertyImage.findMany({
      where: { propertyId },
      orderBy: { order: "asc" },
    });

    return NextResponse.json({
      images: allImages.slice(-images.length),
      count: created.count,
    });
  } catch (error) {
    console.error("[IMAGES_POST_ERROR]", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 },
    );
  }
}

export async function GET(_request: Request, { params }: RouteParams) {
  try {
    const { id: propertyId } = await params;

    const images = await db.propertyImage.findMany({
      where: { propertyId },
      orderBy: { order: "asc" },
    });

    return NextResponse.json({ images });
  } catch (error) {
    console.error("[IMAGES_GET_ERROR]", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 },
    );
  }
}
