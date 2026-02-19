import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { getStripe } from "@/lib/stripe";

export async function POST(request: Request) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { reservationId } = await request.json();

    const reservation = await db.reservation.findUnique({
      where: { id: reservationId },
      include: {
        property: {
          include: { images: { take: 1 } },
        },
      },
    });

    if (!reservation) {
      return NextResponse.json(
        { error: "Reservation not found" },
        { status: 404 },
      );
    }

    if (reservation.userId !== session.user.id) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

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
              name: reservation.property.title,
              description: `${reservation.nights} nights stay`,
              images: reservation.property.images[0]
                ? [reservation.property.images[0].url]
                : [],
            },
            unit_amount: reservation.totalPrice,
          },
          quantity: 1,
        },
      ],
      metadata: {
        reservationId: reservation.id,
        userId: session.user.id,
      },
      success_url: `${appUrl}/trips?success=true&reservationId=${reservation.id}`,
      cancel_url: `${appUrl}/properties/${reservation.propertyId}?canceled=true`,
    });

    // Store session ID
    await db.reservation.update({
      where: { id: reservation.id },
      data: { stripeSessionId: checkoutSession.id },
    });

    return NextResponse.json({ url: checkoutSession.url });
  } catch (error) {
    console.error("[CHECKOUT_ERROR]", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 },
    );
  }
}
