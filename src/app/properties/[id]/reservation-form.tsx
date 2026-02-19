"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import { toast } from "sonner";
import { format, differenceInDays } from "date-fns";
import { Loader2, Minus, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
} from "@/components/ui/card";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Calendar } from "@/components/ui/calendar";
import { Separator } from "@/components/ui/separator";
import { formatPrice, calculatePriceBreakdown } from "@/lib/utils/format";
import { useAuthModal } from "@/stores";
import type { DateRange } from "react-day-picker";

interface ReservationFormProps {
  propertyId: string;
  price: number;
  cleaningFee: number;
  maxGuests: number;
}

export function ReservationForm({
  propertyId,
  price,
  cleaningFee,
  maxGuests,
}: ReservationFormProps) {
  const router = useRouter();
  const { data: session } = useSession();
  const authModal = useAuthModal();
  const [isLoading, setIsLoading] = useState(false);
  const [dateRange, setDateRange] = useState<DateRange | undefined>();
  const [guests, setGuests] = useState(1);

  const nights =
    dateRange?.from && dateRange?.to
      ? differenceInDays(dateRange.to, dateRange.from)
      : 0;

  const breakdown =
    nights > 0
      ? calculatePriceBreakdown(
          price,
          dateRange!.from!,
          dateRange!.to!,
          cleaningFee,
        )
      : null;

  const handleReserve = async () => {
    if (!session?.user) {
      authModal.open("login");
      return;
    }

    if (!dateRange?.from || !dateRange?.to) {
      toast.error("Please select your dates");
      return;
    }

    setIsLoading(true);

    try {
      const res = await fetch("/api/reservations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          propertyId,
          startDate: dateRange.from.toISOString(),
          endDate: dateRange.to.toISOString(),
          guests,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        toast.error(data.error || "Failed to create reservation");
        return;
      }

      // Redirect to Stripe checkout or confirmation
      if (data.checkoutUrl) {
        router.push(data.checkoutUrl);
      } else {
        toast.success("Reservation created!");
        router.push("/trips");
      }
    } catch {
      toast.error("Something went wrong");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Card className="shadow-lg">
      <CardHeader className="pb-4">
        <div className="flex items-baseline gap-1">
          <span className="text-2xl font-bold">{formatPrice(price)}</span>
          <span className="text-muted-foreground">/ night</span>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Date Picker */}
        <div className="grid grid-cols-2 gap-0 overflow-hidden rounded-lg border">
          <Popover>
            <PopoverTrigger asChild>
              <button className="flex flex-col border-r p-3 text-left hover:bg-muted/50">
                <span className="text-[10px] font-semibold uppercase">
                  Check-in
                </span>
                <span className="text-sm">
                  {dateRange?.from
                    ? format(dateRange.from, "MMM d, yyyy")
                    : "Add date"}
                </span>
              </button>
            </PopoverTrigger>
            <PopoverContent className="w-auto p-0" align="start">
              <Calendar
                mode="range"
                selected={dateRange}
                onSelect={setDateRange}
                numberOfMonths={2}
                disabled={{ before: new Date() }}
              />
            </PopoverContent>
          </Popover>

          <Popover>
            <PopoverTrigger asChild>
              <button className="flex flex-col p-3 text-left hover:bg-muted/50">
                <span className="text-[10px] font-semibold uppercase">
                  Checkout
                </span>
                <span className="text-sm">
                  {dateRange?.to
                    ? format(dateRange.to, "MMM d, yyyy")
                    : "Add date"}
                </span>
              </button>
            </PopoverTrigger>
            <PopoverContent className="w-auto p-0" align="end">
              <Calendar
                mode="range"
                selected={dateRange}
                onSelect={setDateRange}
                numberOfMonths={2}
                disabled={{ before: new Date() }}
              />
            </PopoverContent>
          </Popover>
        </div>

        {/* Guests */}
        <div className="flex items-center justify-between rounded-lg border p-3">
          <div>
            <span className="text-[10px] font-semibold uppercase">Guests</span>
            <p className="text-sm">
              {guests} guest{guests > 1 ? "s" : ""}
            </p>
          </div>
          <div className="flex items-center gap-3">
            <Button
              variant="outline"
              size="icon"
              className="h-8 w-8"
              disabled={guests <= 1}
              onClick={() => setGuests(Math.max(1, guests - 1))}
            >
              <Minus className="h-3 w-3" />
            </Button>
            <span className="w-4 text-center text-sm font-medium">
              {guests}
            </span>
            <Button
              variant="outline"
              size="icon"
              className="h-8 w-8"
              disabled={guests >= maxGuests}
              onClick={() => setGuests(Math.min(maxGuests, guests + 1))}
            >
              <Plus className="h-3 w-3" />
            </Button>
          </div>
        </div>

        {/* Price Breakdown */}
        {breakdown && (
          <div className="space-y-3 pt-2">
            <div className="flex items-center justify-between text-sm">
              <span className="underline">
                {formatPrice(price)} × {nights} night{nights > 1 ? "s" : ""}
              </span>
              <span>{formatPrice(breakdown.subtotal)}</span>
            </div>
            {breakdown.cleaningFee > 0 && (
              <div className="flex items-center justify-between text-sm">
                <span className="underline">Cleaning fee</span>
                <span>{formatPrice(breakdown.cleaningFee)}</span>
              </div>
            )}
            <div className="flex items-center justify-between text-sm">
              <span className="underline">Service fee</span>
              <span>{formatPrice(breakdown.serviceFee)}</span>
            </div>
            <Separator />
            <div className="flex items-center justify-between font-semibold">
              <span>Total</span>
              <span>{formatPrice(breakdown.total)}</span>
            </div>
          </div>
        )}
      </CardContent>
      <CardFooter>
        <Button
          onClick={handleReserve}
          disabled={isLoading || !dateRange?.from || !dateRange?.to}
          className="w-full"
          size="lg"
        >
          {isLoading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
          {!session?.user ? "Sign in to reserve" : "Reserve"}
        </Button>
      </CardFooter>
    </Card>
  );
}
