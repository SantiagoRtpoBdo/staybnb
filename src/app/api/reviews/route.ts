import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { reviewSchema } from "@/lib/validators";

export async function POST(request: Request) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const validated = reviewSchema.safeParse(body);

    if (!validated.success) {
      return NextResponse.json(
        { error: validated.error.issues[0].message },
        { status: 400 },
      );
    }

    const { propertyId, rating, comment } = validated.data;

    // Check if user has a completed reservation for this property
    const hasStayed = await db.reservation.findFirst({
      where: {
        userId: session.user.id,
        propertyId,
        status: { in: ["CONFIRMED", "COMPLETED"] },
        endDate: { lt: new Date() },
      },
    });

    if (!hasStayed) {
      return NextResponse.json(
        {
          error:
            "You can only review properties where you have completed a stay",
        },
        { status: 403 },
      );
    }

    // Check for existing review
    const existingReview = await db.review.findUnique({
      where: {
        userId_propertyId: {
          userId: session.user.id,
          propertyId,
        },
      },
    });

    if (existingReview) {
      return NextResponse.json(
        { error: "You have already reviewed this property" },
        { status: 409 },
      );
    }

    const review = await db.review.create({
      data: {
        rating,
        comment,
        userId: session.user.id,
        propertyId,
      },
    });

    return NextResponse.json({ review }, { status: 201 });
  } catch (error) {
    console.error("[REVIEW_ERROR]", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 },
    );
  }
}
