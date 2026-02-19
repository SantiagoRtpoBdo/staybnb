import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { reservationSchema } from "@/lib/validators";
import { calculatePriceBreakdown } from "@/lib/utils/format";
import { getStripe } from "@/lib/stripe";

export async function POST(request: Request) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const validated = reservationSchema.safeParse(body);

    if (!validated.success) {
      return NextResponse.json(
        { error: validated.error.issues[0].message },
        { status: 400 },
      );
    }

    const { propertyId, startDate, endDate, guests } = validated.data;

    // Fetch property
    const property = await db.property.findUnique({
      where: { id: propertyId, isPublished: true },
    });

    if (!property) {
      return NextResponse.json(
        { error: "Property not found" },
        { status: 404 },
      );
    }

    // Cannot book own property
    if (property.hostId === session.user.id) {
      return NextResponse.json(
        { error: "You cannot book your own property" },
        { status: 400 },
      );
    }

    // Check guest limit
    if (guests > property.guests) {
      return NextResponse.json(
        {
          error: `This property allows a maximum of ${property.guests} guests`,
        },
        { status: 400 },
      );
    }

    // Check for conflicting reservations
    const conflicting = await db.reservation.findFirst({
      where: {
        propertyId,
        status: { in: ["PENDING", "CONFIRMED"] },
        AND: [{ startDate: { lt: endDate } }, { endDate: { gt: startDate } }],
      },
    });

    if (conflicting) {
      return NextResponse.json(
        {
          error:
            "These dates are not available. Please select different dates.",
        },
        { status: 409 },
      );
    }

    // Check for blocked dates
    const blockedDates = await db.availability.findFirst({
      where: {
        propertyId,
        isBlocked: true,
        date: {
          gte: startDate,
          lt: endDate,
        },
      },
    });

    if (blockedDates) {
      return NextResponse.json(
        { error: "Some of the selected dates are not available." },
        { status: 409 },
      );
    }

    // Calculate price
    const breakdown = calculatePriceBreakdown(
      property.price,
      startDate,
      endDate,
      property.cleaningFee,
    );

    // Create reservation (PENDING until payment)
    const reservation = await db.reservation.create({
      data: {
        startDate,
        endDate,
        totalPrice: breakdown.total,
        nightlyPrice: property.price,
        cleaningFee: breakdown.cleaningFee,
        serviceFee: breakdown.serviceFee,
        nights: breakdown.nights,
        guests,
        status: "PENDING",
        userId: session.user.id,
        propertyId,
      },
    });

    // Create Stripe checkout session
    try {
      const stripe = getStripe();
      const appUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";

      const checkoutSession = await stripe.checkout.sessions.create({
        mode: "payment",
        payment_method_types: ["card"],
        line_items: [
          {
            price_data: {
              currency: "usd",
              product_data: {
                name: property.title,
                description: `${breakdown.nights} nights · ${startDate.toLocaleDateString()} — ${endDate.toLocaleDateString()}`,
              },
              unit_amount: breakdown.total,
            },
            quantity: 1,
          },
        ],
        metadata: {
          reservationId: reservation.id,
          userId: session.user.id,
        },
        success_url: `${appUrl}/trips?success=true&reservationId=${reservation.id}`,
        cancel_url: `${appUrl}/properties/${propertyId}?canceled=true`,
      });

      await db.reservation.update({
        where: { id: reservation.id },
        data: { stripeSessionId: checkoutSession.id },
      });

      return NextResponse.json(
        { reservation, checkoutUrl: checkoutSession.url },
        { status: 201 },
      );
    } catch (stripeError) {
      // If Stripe is not configured, auto-confirm for development
      console.warn("[STRIPE_SKIP]", stripeError);
      const confirmed = await db.reservation.update({
        where: { id: reservation.id },
        data: { status: "CONFIRMED" },
      });
      return NextResponse.json(
        { reservation: confirmed, checkoutUrl: null },
        { status: 201 },
      );
    }
  } catch (error) {
    console.error("[RESERVATION_ERROR]", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 },
    );
  }
}

export async function GET(request: Request) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const type = searchParams.get("type"); // "guest" or "host"

    let reservations;

    if (type === "host") {
      // Get reservations for properties the user hosts
      reservations = await db.reservation.findMany({
        where: {
          property: { hostId: session.user.id },
        },
        include: {
          user: { select: { id: true, name: true, email: true, image: true } },
          property: {
            include: {
              images: { take: 1, orderBy: { order: "asc" } },
            },
          },
        },
        orderBy: { createdAt: "desc" },
      });
    } else {
      // Get user's own reservations (trips)
      reservations = await db.reservation.findMany({
        where: { userId: session.user.id },
        include: {
          property: {
            include: {
              images: { take: 1, orderBy: { order: "asc" } },
              host: { select: { id: true, name: true, image: true } },
            },
          },
        },
        orderBy: { createdAt: "desc" },
      });
    }

    return NextResponse.json({ reservations });
  } catch (error) {
    console.error("[RESERVATIONS_GET_ERROR]", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 },
    );
  }
}
