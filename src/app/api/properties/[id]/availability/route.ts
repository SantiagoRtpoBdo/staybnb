import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { auth } from "@/lib/auth";
import { eachDayOfInterval, startOfDay } from "date-fns";

interface RouteParams {
  params: Promise<{ id: string }>;
}

// GET availability for a property
export async function GET(request: Request, { params }: RouteParams) {
  try {
    const { id: propertyId } = await params;
    const { searchParams } = new URL(request.url);
    const startDate = searchParams.get("start");
    const endDate = searchParams.get("end");

    if (!startDate || !endDate) {
      return NextResponse.json(
        { error: "start and end date params required" },
        { status: 400 },
      );
    }

    // Get blocked dates
    const blocked = await db.availability.findMany({
      where: {
        propertyId,
        date: {
          gte: new Date(startDate),
          lte: new Date(endDate),
        },
        isBlocked: true,
      },
      select: { date: true },
    });

    // Get booked dates from confirmed reservations
    const reservations = await db.reservation.findMany({
      where: {
        propertyId,
        status: { in: ["PENDING", "CONFIRMED"] },
        AND: [
          { startDate: { lte: new Date(endDate) } },
          { endDate: { gte: new Date(startDate) } },
        ],
      },
      select: { startDate: true, endDate: true },
    });

    const bookedDates: Date[] = [];
    for (const res of reservations) {
      const days = eachDayOfInterval({
        start: res.startDate,
        end: new Date(res.endDate.getTime() - 86400000), // Exclude checkout day
      });
      bookedDates.push(...days);
    }

    // Get custom prices
    const customPrices = await db.availability.findMany({
      where: {
        propertyId,
        date: {
          gte: new Date(startDate),
          lte: new Date(endDate),
        },
        customPrice: { not: null },
      },
      select: { date: true, customPrice: true },
    });

    return NextResponse.json({
      blockedDates: blocked.map((b: { date: Date }) => b.date.toISOString()),
      bookedDates: bookedDates.map((d) => d.toISOString()),
      customPrices: customPrices.map(
        (cp: { date: Date; customPrice: number | null }) => ({
          date: cp.date.toISOString(),
          price: cp.customPrice,
        }),
      ),
    });
  } catch (error) {
    console.error("[AVAILABILITY_GET_ERROR]", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 },
    );
  }
}

// POST — Update availability (host only)
export async function POST(request: Request, { params }: RouteParams) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id: propertyId } = await params;

    // Verify ownership
    const property = await db.property.findUnique({
      where: { id: propertyId },
      select: { hostId: true },
    });

    if (!property || property.hostId !== session.user.id) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const body = await request.json();
    const { dates, isBlocked, customPrice } = body as {
      dates: string[];
      isBlocked?: boolean;
      customPrice?: number | null;
    };

    if (!dates || !Array.isArray(dates)) {
      return NextResponse.json(
        { error: "dates array required" },
        { status: 400 },
      );
    }

    // Upsert each date
    const operations = dates.map((dateStr) => {
      const date = startOfDay(new Date(dateStr));
      return db.availability.upsert({
        where: {
          propertyId_date: { propertyId, date },
        },
        create: {
          propertyId,
          date,
          isBlocked: isBlocked ?? false,
          customPrice: customPrice ?? null,
        },
        update: {
          isBlocked: isBlocked ?? false,
          customPrice: customPrice ?? null,
        },
      });
    });

    await db.$transaction(operations);

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("[AVAILABILITY_UPDATE_ERROR]", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 },
    );
  }
}
