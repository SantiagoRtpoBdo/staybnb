import type {
  Property,
  PropertyImage,
  User,
  Reservation,
  Review,
} from "@/generated/prisma/client";

// ━━━ Extended types with relations ━━━

export type PropertyWithImages = Property & {
  images: PropertyImage[];
};

export type PropertyWithHost = Property & {
  host: Pick<User, "id" | "name" | "image">;
  images: PropertyImage[];
};

export type PropertyFull = Property & {
  host: Pick<User, "id" | "name" | "image" | "createdAt">;
  images: PropertyImage[];
  reviews: (Review & {
    user: Pick<User, "id" | "name" | "image">;
  })[];
  _count: {
    reviews: number;
    reservations: number;
  };
};

export type PropertyCard = Pick<
  Property,
  | "id"
  | "title"
  | "price"
  | "country"
  | "city"
  | "type"
  | "guests"
  | "bedrooms"
  | "beds"
  | "bathrooms"
  | "latitude"
  | "longitude"
> & {
  images: Pick<PropertyImage, "id" | "url" | "altText">[];
  _count: { reviews: number };
  _avg: { rating: number | null };
  isFavorited?: boolean;
};

export type ReservationWithProperty = Reservation & {
  property: PropertyWithImages & {
    host: Pick<User, "id" | "name" | "image">;
  };
};

export type ReservationWithUser = Reservation & {
  user: Pick<User, "id" | "name" | "email" | "image">;
};

// ━━━ API Response types ━━━

export type ApiResponse<T> =
  | {
      success: true;
      data: T;
    }
  | {
      success: false;
      error: string;
    };

export type PaginatedResponse<T> = {
  items: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
  hasMore: boolean;
};

// ━━━ Map types ━━━

export type MapBounds = {
  north: number;
  south: number;
  east: number;
  west: number;
};

export type MapMarker = {
  id: string;
  latitude: number;
  longitude: number;
  price: number;
  title: string;
};

// ━━━ Availability types ━━━

export type DateRange = {
  from: Date;
  to: Date;
};

export type AvailabilityDay = {
  date: Date;
  isBlocked: boolean;
  isBooked: boolean;
  customPrice: number | null;
};

// ━━━ Price breakdown ━━━

export type PriceBreakdown = {
  nightlyRate: number;
  nights: number;
  subtotal: number;
  cleaningFee: number;
  serviceFee: number;
  total: number;
};

// ━━━ Filter state ━━━

export type FilterState = {
  query?: string;
  country?: string;
  city?: string;
  type?: string;
  minPrice?: number;
  maxPrice?: number;
  guests?: number;
  bedrooms?: number;
  bathrooms?: number;
  startDate?: Date;
  endDate?: Date;
  amenities?: string[];
  sortBy?: "price_asc" | "price_desc" | "rating" | "newest";
};
