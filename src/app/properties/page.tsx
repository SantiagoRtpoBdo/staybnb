import { Suspense } from "react";
import { PropertyGrid } from "./property-grid";
import { SearchFilters } from "./search-filters";
import { Skeleton } from "@/components/ui/skeleton";

export const metadata = {
  title: "Browse Properties",
  description:
    "Find your perfect stay from our curated collection of properties worldwide.",
};

function PropertyGridSkeleton() {
  return (
    <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
      {Array.from({ length: 8 }).map((_, i) => (
        <div key={i} className="space-y-3">
          <Skeleton className="aspect-[4/3] w-full rounded-xl" />
          <Skeleton className="h-4 w-3/4" />
          <Skeleton className="h-3 w-1/2" />
          <Skeleton className="h-3 w-1/3" />
        </div>
      ))}
    </div>
  );
}

export default function PropertiesPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  return (
    <div className="mx-auto max-w-screen-2xl px-4 py-6 sm:px-6 lg:px-8">
      {/* Search & Filters */}
      <SearchFilters />

      {/* Property Grid */}
      <div className="mt-8">
        <Suspense fallback={<PropertyGridSkeleton />}>
          <PropertyGrid searchParams={searchParams} />
        </Suspense>
      </div>
    </div>
  );
}
