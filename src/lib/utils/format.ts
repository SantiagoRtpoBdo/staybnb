import {
  format,
  differenceInDays,
  isAfter,
  isBefore,
  isSameDay,
  eachDayOfInterval,
} from "date-fns";
import { SERVICE_FEE_PERCENTAGE } from "@/config/constants";
import type { PriceBreakdown } from "@/types";

/**
 * Format price from cents to display string
 */
export function formatPrice(cents: number, currency = "USD"): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency,
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(cents / 100);
}

/**
 * Format price from cents with decimals
 */
export function formatPriceExact(cents: number, currency = "USD"): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency,
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(cents / 100);
}

/**
 * Calculate full price breakdown for a reservation
 */
export function calculatePriceBreakdown(
  nightlyRate: number,
  startDate: Date,
  endDate: Date,
  cleaningFee: number = 0,
): PriceBreakdown {
  const nights = differenceInDays(endDate, startDate);
  const subtotal = nightlyRate * nights;
  const serviceFee = Math.round(subtotal * SERVICE_FEE_PERCENTAGE);
  const total = subtotal + cleaningFee + serviceFee;

  return {
    nightlyRate,
    nights,
    subtotal,
    cleaningFee,
    serviceFee,
    total,
  };
}

/**
 * Format a date for display
 */
export function formatDate(
  date: Date | string,
  formatStr = "MMM d, yyyy",
): string {
  return format(new Date(date), formatStr);
}

/**
 * Format a date range for display
 */
export function formatDateRange(
  start: Date | string,
  end: Date | string,
): string {
  const s = new Date(start);
  const e = new Date(end);
  if (s.getMonth() === e.getMonth() && s.getFullYear() === e.getFullYear()) {
    return `${format(s, "MMM d")} – ${format(e, "d, yyyy")}`;
  }
  if (s.getFullYear() === e.getFullYear()) {
    return `${format(s, "MMM d")} – ${format(e, "MMM d, yyyy")}`;
  }
  return `${format(s, "MMM d, yyyy")} – ${format(e, "MMM d, yyyy")}`;
}

/**
 * Check if a date range overlaps with another
 */
export function dateRangesOverlap(
  start1: Date,
  end1: Date,
  start2: Date,
  end2: Date,
): boolean {
  return isBefore(start1, end2) && isAfter(end1, start2);
}

/**
 * Check if a specific date is within a date range
 */
export function isDateInRange(date: Date, start: Date, end: Date): boolean {
  return (
    (isAfter(date, start) || isSameDay(date, start)) &&
    (isBefore(date, end) || isSameDay(date, end))
  );
}

/**
 * Get all dates in a range as an array
 */
export function getDatesInRange(start: Date, end: Date): Date[] {
  return eachDayOfInterval({ start, end });
}

/**
 * Calculate the average rating from an array of ratings
 */
export function calculateAverageRating(ratings: number[]): number {
  if (ratings.length === 0) return 0;
  const sum = ratings.reduce((acc, r) => acc + r, 0);
  return Math.round((sum / ratings.length) * 10) / 10;
}

/**
 * Format a rating for display
 */
export function formatRating(rating: number): string {
  return rating.toFixed(1);
}

/**
 * Truncate text with ellipsis
 */
export function truncate(text: string, maxLength: number): string {
  if (text.length <= maxLength) return text;
  return text.slice(0, maxLength).trimEnd() + "…";
}

/**
 * Generate a URL-friendly slug from text
 */
export function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^\w\s-]/g, "")
    .replace(/[\s_]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

/**
 * Pluralize a word based on count
 */
export function pluralize(
  count: number,
  singular: string,
  plural?: string,
): string {
  if (count === 1) return `${count} ${singular}`;
  return `${count} ${plural || singular + "s"}`;
}

/**
 * Get initials from a name
 */
export function getInitials(name: string): string {
  return name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);
}
