import { z } from "zod";
import {
  MAX_GUESTS,
  MAX_BEDROOMS,
  MAX_BEDS,
  MAX_BATHROOMS,
  MIN_PRICE_CENTS,
  MAX_PRICE_CENTS,
} from "@/config/constants";

// ━━━ AUTH ━━━

export const registerSchema = z.object({
  name: z
    .string()
    .min(2, "Name must be at least 2 characters")
    .max(50, "Name must be less than 50 characters"),
  email: z.string().email("Invalid email address"),
  password: z
    .string()
    .min(8, "Password must be at least 8 characters")
    .regex(
      /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/,
      "Password must contain at least one uppercase letter, one lowercase letter, and one number",
    ),
});

export const loginSchema = z.object({
  email: z.string().email("Invalid email address"),
  password: z.string().min(1, "Password is required"),
});

export type RegisterInput = z.infer<typeof registerSchema>;
export type LoginInput = z.infer<typeof loginSchema>;

// ━━━ PROPERTY ━━━

export const propertySchema = z.object({
  title: z
    .string()
    .min(5, "Title must be at least 5 characters")
    .max(100, "Title must be less than 100 characters"),
  description: z
    .string()
    .min(20, "Description must be at least 20 characters")
    .max(5000, "Description must be less than 5000 characters"),
  type: z.enum([
    "HOUSE",
    "APARTMENT",
    "CABIN",
    "VILLA",
    "LOFT",
    "STUDIO",
    "PENTHOUSE",
    "COTTAGE",
    "TOWNHOUSE",
  ]),
  price: z
    .number()
    .int()
    .min(MIN_PRICE_CENTS, `Minimum price is $${MIN_PRICE_CENTS / 100}`)
    .max(MAX_PRICE_CENTS, `Maximum price is $${MAX_PRICE_CENTS / 100}`),
  cleaningFee: z.number().int().min(0).default(0),
  serviceFee: z.number().int().min(0).default(0),
  country: z.string().min(1, "Country is required"),
  state: z.string().optional(),
  city: z.string().min(1, "City is required"),
  address: z.string().min(1, "Address is required"),
  zipCode: z.string().optional(),
  latitude: z.number().min(-90).max(90),
  longitude: z.number().min(-180).max(180),
  guests: z.number().int().min(1).max(MAX_GUESTS),
  bedrooms: z.number().int().min(1).max(MAX_BEDROOMS),
  beds: z.number().int().min(1).max(MAX_BEDS),
  bathrooms: z.number().int().min(1).max(MAX_BATHROOMS),
  amenities: z.array(z.string()).default([]),
});

export type PropertyInput = z.infer<typeof propertySchema>;

// ━━━ RESERVATION ━━━

export const reservationSchema = z
  .object({
    propertyId: z.string().cuid(),
    startDate: z.coerce.date(),
    endDate: z.coerce.date(),
    guests: z.number().int().min(1).max(MAX_GUESTS),
  })
  .refine((data) => data.endDate > data.startDate, {
    message: "End date must be after start date",
    path: ["endDate"],
  });

export type ReservationInput = z.infer<typeof reservationSchema>;

// ━━━ REVIEW ━━━

export const reviewSchema = z.object({
  propertyId: z.string().cuid(),
  rating: z.number().int().min(1).max(5),
  comment: z
    .string()
    .min(10, "Review must be at least 10 characters")
    .max(2000, "Review must be less than 2000 characters"),
});

export type ReviewInput = z.infer<typeof reviewSchema>;

// ━━━ SEARCH / FILTERS ━━━

export const searchSchema = z.object({
  query: z.string().optional(),
  country: z.string().optional(),
  city: z.string().optional(),
  type: z
    .enum([
      "HOUSE",
      "APARTMENT",
      "CABIN",
      "VILLA",
      "LOFT",
      "STUDIO",
      "PENTHOUSE",
      "COTTAGE",
      "TOWNHOUSE",
    ])
    .optional(),
  minPrice: z.coerce.number().int().min(0).optional(),
  maxPrice: z.coerce.number().int().min(0).optional(),
  guests: z.coerce.number().int().min(1).optional(),
  bedrooms: z.coerce.number().int().min(1).optional(),
  bathrooms: z.coerce.number().int().min(1).optional(),
  startDate: z.coerce.date().optional(),
  endDate: z.coerce.date().optional(),
  amenities: z.array(z.string()).optional(),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
  sortBy: z
    .enum(["price_asc", "price_desc", "rating", "newest"])
    .default("newest"),
  bounds: z
    .object({
      north: z.number(),
      south: z.number(),
      east: z.number(),
      west: z.number(),
    })
    .optional(),
});

export type SearchInput = z.infer<typeof searchSchema>;
