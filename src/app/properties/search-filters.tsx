"use client";

import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Search, SlidersHorizontal, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Slider } from "@/components/ui/slider";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { Badge } from "@/components/ui/badge";
import { PROPERTY_TYPES } from "@/config/constants";
import { PropertyTypeIcon } from "@/components/shared/property-type-icon";
import { formatPrice } from "@/lib/utils/format";

export function SearchFilters() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [isOpen, setIsOpen] = useState(false);

  // Local filter state
  const [location, setLocation] = useState(searchParams.get("city") || "");
  const [priceRange, setPriceRange] = useState<[number, number]>([
    Number(searchParams.get("minPrice")) || 0,
    Number(searchParams.get("maxPrice")) || 5000000,
  ]);
  const [guests, setGuests] = useState(searchParams.get("guests") || "");
  const [bedrooms, setBedrooms] = useState(searchParams.get("bedrooms") || "");
  const [propertyType, setPropertyType] = useState(
    searchParams.get("type") || "",
  );
  const [sortBy, setSortBy] = useState(searchParams.get("sortBy") || "newest");

  const activeFilterCount = [
    searchParams.get("type"),
    searchParams.get("minPrice"),
    searchParams.get("maxPrice"),
    searchParams.get("guests"),
    searchParams.get("bedrooms"),
    searchParams.get("city"),
  ].filter(Boolean).length;

  const applyFilters = () => {
    const params = new URLSearchParams(searchParams.toString());
    // Update filter params
    if (location) params.set("city", location);
    else params.delete("city");
    if (propertyType) params.set("type", propertyType);
    else params.delete("type");
    if (priceRange[0] > 0) params.set("minPrice", String(priceRange[0]));
    else params.delete("minPrice");
    if (priceRange[1] < 5000000) params.set("maxPrice", String(priceRange[1]));
    else params.delete("maxPrice");
    if (guests) params.set("guests", guests);
    else params.delete("guests");
    if (bedrooms) params.set("bedrooms", bedrooms);
    else params.delete("bedrooms");
    if (sortBy !== "newest") params.set("sortBy", sortBy);
    else params.delete("sortBy");
    params.delete("page");

    router.push(`/properties?${params.toString()}`);
    setIsOpen(false);
  };

  const clearFilters = () => {
    setLocation("");
    setPriceRange([0, 5000000]);
    setGuests("");
    setBedrooms("");
    setPropertyType("");
    setSortBy("newest");
    router.push("/properties");
    setIsOpen(false);
  };

  return (
    <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
      {/* Search Bar */}
      <div className="relative flex-1 max-w-lg">
        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          placeholder="Search by city or country..."
          value={location}
          onChange={(e) => setLocation(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") applyFilters();
          }}
          className="pl-9"
        />
      </div>

      <div className="flex items-center gap-2">
        {/* Sort */}
        <Select
          value={sortBy}
          onValueChange={(v) => {
            setSortBy(v);
            // Auto-apply sort immediately
            const params = new URLSearchParams(searchParams.toString());
            if (v !== "newest") {
              params.set("sortBy", v);
            } else {
              params.delete("sortBy");
            }
            router.push(`/properties?${params.toString()}`);
          }}
        >
          <SelectTrigger className="w-[160px]">
            <SelectValue placeholder="Sort by" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="newest">Newest</SelectItem>
            <SelectItem value="price_asc">Price: Low to High</SelectItem>
            <SelectItem value="price_desc">Price: High to Low</SelectItem>
            <SelectItem value="rating">Top Rated</SelectItem>
          </SelectContent>
        </Select>

        {/* Filters Sheet */}
        <Sheet open={isOpen} onOpenChange={setIsOpen}>
          <SheetTrigger asChild>
            <Button variant="outline" className="gap-2">
              <SlidersHorizontal className="h-4 w-4" />
              Filters
              {activeFilterCount > 0 && (
                <Badge
                  variant="secondary"
                  className="ml-1 h-5 w-5 rounded-full p-0 text-xs"
                >
                  {activeFilterCount}
                </Badge>
              )}
            </Button>
          </SheetTrigger>
          <SheetContent className="overflow-y-auto">
            <SheetHeader>
              <SheetTitle>Filters</SheetTitle>
            </SheetHeader>

            <div className="mt-6 space-y-6">
              {/* Property Type */}
              <div className="space-y-3">
                <Label className="text-sm font-medium">Property Type</Label>
                <Select value={propertyType} onValueChange={setPropertyType}>
                  <SelectTrigger>
                    <SelectValue placeholder="All types" />
                  </SelectTrigger>
                  <SelectContent>
                    {PROPERTY_TYPES.map((type) => (
                      <SelectItem key={type.value} value={type.value}>
                        <span className="flex items-center gap-2">
                          <PropertyTypeIcon
                            icon={type.icon}
                            className="h-4 w-4"
                          />
                          {type.label}
                        </span>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <Separator />

              {/* Price Range */}
              <div className="space-y-3">
                <Label className="text-sm font-medium">
                  Price Range (per night)
                </Label>
                <Slider
                  min={0}
                  max={5000000}
                  step={5000}
                  value={priceRange}
                  onValueChange={(v) => setPriceRange(v as [number, number])}
                  className="mt-2"
                />
                <div className="flex items-center justify-between text-sm text-muted-foreground">
                  <span>{formatPrice(priceRange[0])}</span>
                  <span>{formatPrice(priceRange[1])}</span>
                </div>
              </div>

              <Separator />

              {/* Guests */}
              <div className="space-y-3">
                <Label className="text-sm font-medium">Guests</Label>
                <Select value={guests} onValueChange={setGuests}>
                  <SelectTrigger>
                    <SelectValue placeholder="Any" />
                  </SelectTrigger>
                  <SelectContent>
                    {[1, 2, 3, 4, 5, 6, 8, 10, 12, 16].map((n) => (
                      <SelectItem key={n} value={String(n)}>
                        {n}+ guests
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* Bedrooms */}
              <div className="space-y-3">
                <Label className="text-sm font-medium">Bedrooms</Label>
                <Select value={bedrooms} onValueChange={setBedrooms}>
                  <SelectTrigger>
                    <SelectValue placeholder="Any" />
                  </SelectTrigger>
                  <SelectContent>
                    {[1, 2, 3, 4, 5, 6, 7, 8].map((n) => (
                      <SelectItem key={n} value={String(n)}>
                        {n}+ bedrooms
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <Separator />

              {/* Actions */}
              <div className="flex gap-3">
                <Button
                  variant="outline"
                  onClick={clearFilters}
                  className="flex-1"
                >
                  <X className="mr-2 h-4 w-4" />
                  Clear all
                </Button>
                <Button onClick={applyFilters} className="flex-1">
                  Apply filters
                </Button>
              </div>
            </div>
          </SheetContent>
        </Sheet>
      </div>
    </div>
  );
}
