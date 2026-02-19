import { Search, MapPin, Calendar, Shield } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PROPERTY_TYPES } from "@/config/constants";
import { PropertyTypeIcon } from "@/components/shared/property-type-icon";
import Link from "next/link";

const features = [
  {
    icon: Search,
    title: "Smart Search",
    description:
      "Find the perfect stay with advanced filters — dates, location, price range, and property type.",
  },
  {
    icon: Calendar,
    title: "Instant Booking",
    description:
      "Real-time availability calendars with conflict-free booking. Know exactly what's available.",
  },
  {
    icon: Shield,
    title: "Secure Payments",
    description:
      "Industry-standard payment processing with Stripe. Your transactions are always protected.",
  },
  {
    icon: MapPin,
    title: "Explore the Map",
    description:
      "Browse properties on an interactive map. Discover hidden gems in any neighborhood.",
  },
];

export default function HomePage() {
  return (
    <div>
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-br from-primary/5 via-background to-primary/10">
        <div className="mx-auto max-w-screen-2xl px-4 py-20 sm:px-6 sm:py-28 lg:px-8 lg:py-36">
          <div className="mx-auto max-w-3xl text-center">
            <h1 className="text-4xl font-bold tracking-tight sm:text-5xl lg:text-6xl">
              Find your next
              <span className="block text-primary">extraordinary stay</span>
            </h1>
            <p className="mt-6 text-lg text-muted-foreground sm:text-xl">
              Discover unique homes, apartments, and experiences around the
              world. From cozy cabins to luxury villas — your perfect getaway
              awaits.
            </p>
            <div className="mt-10 flex flex-col items-center justify-center gap-4 sm:flex-row">
              <Link href="/properties">
                <Button size="lg" className="w-full sm:w-auto">
                  <Search className="mr-2 h-4 w-4" />
                  Explore properties
                </Button>
              </Link>
              <Link href="/dashboard/properties/new">
                <Button
                  variant="outline"
                  size="lg"
                  className="w-full sm:w-auto"
                >
                  Become a host
                </Button>
              </Link>
            </div>
          </div>
        </div>

        {/* Decorative elements */}
        <div className="absolute -top-40 right-0 h-80 w-80 rounded-full bg-primary/5 blur-3xl" />
        <div className="absolute -bottom-40 left-0 h-80 w-80 rounded-full bg-primary/5 blur-3xl" />
      </section>

      {/* Property Type Categories */}
      <section className="py-12">
        <div className="mx-auto max-w-screen-2xl px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-6 overflow-x-auto pb-4 scrollbar-hide">
            {PROPERTY_TYPES.map((type) => (
              <Link
                key={type.value}
                href={`/properties?type=${type.value}`}
                className="flex min-w-fit flex-col items-center gap-2 rounded-lg border bg-card px-6 py-4 text-center transition hover:border-primary hover:shadow-md"
              >
                <PropertyTypeIcon
                  icon={type.icon}
                  className="h-6 w-6 text-muted-foreground"
                />
                <span className="text-sm font-medium">{type.label}</span>
              </Link>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
