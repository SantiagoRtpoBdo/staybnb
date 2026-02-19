export const siteConfig = {
  name: "StayBnB",
  description:
    "Discover unique stays and experiences around the world. Book homes, apartments, and more.",
  url: process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000",
  ogImage: "/og.png",
  links: {
    github: "https://github.com/staybnb",
  },
} as const;

export const PROPERTY_TYPES = [
  { value: "HOUSE", label: "House", icon: "home" },
  { value: "APARTMENT", label: "Apartment", icon: "building-2" },
  { value: "CABIN", label: "Cabin", icon: "tree-pine" },
  { value: "VILLA", label: "Villa", icon: "castle" },
  { value: "LOFT", label: "Loft", icon: "building" },
  { value: "STUDIO", label: "Studio", icon: "palette" },
  { value: "PENTHOUSE", label: "Penthouse", icon: "sparkles" },
  { value: "COTTAGE", label: "Cottage", icon: "leaf" },
  { value: "TOWNHOUSE", label: "Townhouse", icon: "hotel" },
] as const;

export const AMENITIES = [
  { value: "wifi", label: "Wi-Fi", icon: "wifi" },
  { value: "parking", label: "Free parking", icon: "car" },
  { value: "pool", label: "Pool", icon: "waves" },
  { value: "hot-tub", label: "Hot tub", icon: "bath" },
  { value: "ac", label: "Air conditioning", icon: "snowflake" },
  { value: "heating", label: "Heating", icon: "flame" },
  { value: "kitchen", label: "Kitchen", icon: "utensils" },
  { value: "washer", label: "Washer", icon: "shirt" },
  { value: "dryer", label: "Dryer", icon: "wind" },
  { value: "tv", label: "TV", icon: "tv" },
  { value: "gym", label: "Gym", icon: "dumbbell" },
  { value: "elevator", label: "Elevator", icon: "arrow-up" },
  { value: "fireplace", label: "Fireplace", icon: "flame" },
  { value: "bbq", label: "BBQ grill", icon: "flame" },
  { value: "balcony", label: "Balcony", icon: "mountain" },
  { value: "garden", label: "Garden", icon: "trees" },
  { value: "pet-friendly", label: "Pet friendly", icon: "paw-print" },
  { value: "smoke-detector", label: "Smoke detector", icon: "shield" },
  { value: "first-aid", label: "First aid kit", icon: "cross" },
  { value: "workspace", label: "Dedicated workspace", icon: "laptop" },
] as const;

export const MAX_GUESTS = 16;
export const MAX_BEDROOMS = 12;
export const MAX_BEDS = 16;
export const MAX_BATHROOMS = 8;
export const MAX_IMAGES = 10;
export const MIN_PRICE_CENTS = 1000; // $10.00
export const MAX_PRICE_CENTS = 10000000; // $100,000.00
export const SERVICE_FEE_PERCENTAGE = 0.12; // 12%
export const DEFAULT_PAGE_SIZE = 20;
