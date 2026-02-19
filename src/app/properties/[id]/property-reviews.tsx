"use client";

import { Star } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { getInitials, formatDate, formatRating } from "@/lib/utils/format";

interface Review {
  id: string;
  rating: number;
  comment: string;
  createdAt: string;
  user: {
    id: string;
    name: string | null;
    image: string | null;
  };
}

interface PropertyReviewsProps {
  reviews: Review[];
  averageRating: number;
  totalReviews: number;
}

export function PropertyReviews({
  reviews,
  averageRating,
  totalReviews,
}: PropertyReviewsProps) {
  if (reviews.length === 0) {
    return (
      <div>
        <h3 className="text-lg font-semibold">Reviews</h3>
        <p className="mt-2 text-muted-foreground">
          No reviews yet. Be the first to leave a review!
        </p>
      </div>
    );
  }

  return (
    <div>
      <div className="flex items-center gap-2">
        <Star className="h-5 w-5 fill-current" />
        <h3 className="text-lg font-semibold">
          {formatRating(averageRating)} · {totalReviews} review
          {totalReviews !== 1 ? "s" : ""}
        </h3>
      </div>

      <div className="mt-6 grid gap-6 sm:grid-cols-2">
        {reviews.map((review) => (
          <div key={review.id} className="space-y-3">
            <div className="flex items-center gap-3">
              <Avatar className="h-10 w-10">
                {review.user.image && <AvatarImage src={review.user.image} />}
                <AvatarFallback>
                  {review.user.name ? getInitials(review.user.name) : "U"}
                </AvatarFallback>
              </Avatar>
              <div>
                <p className="text-sm font-medium">
                  {review.user.name || "Anonymous"}
                </p>
                <p className="text-xs text-muted-foreground">
                  {formatDate(review.createdAt)}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-1">
              {Array.from({ length: 5 }).map((_, i) => (
                <Star
                  key={i}
                  className={`h-3.5 w-3.5 ${
                    i < review.rating
                      ? "fill-current text-yellow-500"
                      : "text-muted-foreground/30"
                  }`}
                />
              ))}
            </div>
            <p className="text-sm text-muted-foreground leading-relaxed">
              {review.comment}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}
