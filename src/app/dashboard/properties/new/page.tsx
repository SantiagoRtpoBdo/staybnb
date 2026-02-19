"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import { toast } from "sonner";
import { ArrowLeft, ArrowRight, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { PROPERTY_TYPES, AMENITIES } from "@/config/constants";
import { PropertyTypeIcon } from "@/components/shared/property-type-icon";
import { useAuthModal } from "@/stores";
import { cn } from "@/lib/utils";

const STEPS = [
  { id: "type", title: "Property Type", description: "What kind of property?" },
  { id: "location", title: "Location", description: "Where is it located?" },
  { id: "details", title: "Details", description: "Tell us about the space" },
  { id: "amenities", title: "Amenities", description: "What do you offer?" },
  { id: "pricing", title: "Pricing", description: "Set your price" },
  {
    id: "description",
    title: "Description",
    description: "Describe your property",
  },
];

export default function NewPropertyPage() {
  const router = useRouter();
  const { data: session } = useSession();
  const authModal = useAuthModal();
  const [step, setStep] = useState(0);
  const [isLoading, setIsLoading] = useState(false);

  const [formData, setFormData] = useState({
    type: "",
    country: "",
    state: "",
    city: "",
    address: "",
    zipCode: "",
    latitude: 0,
    longitude: 0,
    guests: 1,
    bedrooms: 1,
    beds: 1,
    bathrooms: 1,
    amenities: [] as string[],
    price: 5000,
    cleaningFee: 0,
    title: "",
    description: "",
  });

  if (!session?.user) {
    authModal.open("login");
    return null;
  }

  const updateField = (field: string, value: unknown) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const toggleAmenity = (amenity: string) => {
    setFormData((prev) => ({
      ...prev,
      amenities: prev.amenities.includes(amenity)
        ? prev.amenities.filter((a) => a !== amenity)
        : [...prev.amenities, amenity],
    }));
  };

  const handleSubmit = async () => {
    setIsLoading(true);
    try {
      const res = await fetch("/api/properties", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      const data = await res.json();

      if (!res.ok) {
        toast.error(data.error || "Failed to create property");
        return;
      }

      toast.success("Property created! You can now add images and publish it.");
      router.push(`/dashboard/properties/${data.property.id}`);
    } catch {
      toast.error("Something went wrong");
    } finally {
      setIsLoading(false);
    }
  };

  const canProceed = () => {
    switch (step) {
      case 0:
        return !!formData.type;
      case 1:
        return !!formData.country && !!formData.city && !!formData.address;
      case 2:
        return formData.guests >= 1 && formData.bedrooms >= 1;
      case 3:
        return true;
      case 4:
        return formData.price >= 1000;
      case 5:
        return formData.title.length >= 5 && formData.description.length >= 20;
      default:
        return false;
    }
  };

  return (
    <div className="mx-auto max-w-2xl px-4 py-8 sm:px-6 lg:px-8">
      {/* Progress */}
      <div className="mb-8">
        <div className="flex items-center justify-between text-sm text-muted-foreground">
          <span>
            Step {step + 1} of {STEPS.length}
          </span>
          <span>{STEPS[step].title}</span>
        </div>
        <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-muted">
          <div
            className="h-full rounded-full bg-primary transition-all duration-300"
            style={{ width: `${((step + 1) / STEPS.length) * 100}%` }}
          />
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>{STEPS[step].title}</CardTitle>
          <CardDescription>{STEPS[step].description}</CardDescription>
        </CardHeader>
        <CardContent>
          {/* Step 0: Property Type */}
          {step === 0 && (
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
              {PROPERTY_TYPES.map((type) => (
                <button
                  key={type.value}
                  onClick={() => updateField("type", type.value)}
                  className={cn(
                    "flex flex-col items-center gap-2 rounded-lg border p-4 transition hover:border-primary",
                    formData.type === type.value &&
                      "border-primary bg-primary/5 ring-1 ring-primary",
                  )}
                >
                  <PropertyTypeIcon
                    icon={type.icon}
                    className="h-8 w-8 text-muted-foreground"
                  />
                  <span className="text-sm font-medium">{type.label}</span>
                </button>
              ))}
            </div>
          )}

          {/* Step 1: Location */}
          {step === 1 && (
            <div className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label>Country *</Label>
                  <Input
                    value={formData.country}
                    onChange={(e) => updateField("country", e.target.value)}
                    placeholder="e.g. United States"
                  />
                </div>
                <div className="space-y-2">
                  <Label>State / Province</Label>
                  <Input
                    value={formData.state}
                    onChange={(e) => updateField("state", e.target.value)}
                    placeholder="e.g. California"
                  />
                </div>
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label>City *</Label>
                  <Input
                    value={formData.city}
                    onChange={(e) => updateField("city", e.target.value)}
                    placeholder="e.g. Los Angeles"
                  />
                </div>
                <div className="space-y-2">
                  <Label>Zip Code</Label>
                  <Input
                    value={formData.zipCode}
                    onChange={(e) => updateField("zipCode", e.target.value)}
                    placeholder="e.g. 90001"
                  />
                </div>
              </div>
              <div className="space-y-2">
                <Label>Street Address *</Label>
                <Input
                  value={formData.address}
                  onChange={(e) => updateField("address", e.target.value)}
                  placeholder="e.g. 123 Main Street"
                />
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label>Latitude</Label>
                  <Input
                    type="number"
                    step="any"
                    value={formData.latitude}
                    onChange={(e) =>
                      updateField("latitude", parseFloat(e.target.value) || 0)
                    }
                    placeholder="34.0522"
                  />
                </div>
                <div className="space-y-2">
                  <Label>Longitude</Label>
                  <Input
                    type="number"
                    step="any"
                    value={formData.longitude}
                    onChange={(e) =>
                      updateField("longitude", parseFloat(e.target.value) || 0)
                    }
                    placeholder="-118.2437"
                  />
                </div>
              </div>
            </div>
          )}

          {/* Step 2: Details */}
          {step === 2 && (
            <div className="space-y-6">
              {[
                { key: "guests", label: "Maximum guests", max: 16 },
                { key: "bedrooms", label: "Bedrooms", max: 12 },
                { key: "beds", label: "Beds", max: 16 },
                { key: "bathrooms", label: "Bathrooms", max: 8 },
              ].map(({ key, label, max }) => (
                <div key={key} className="flex items-center justify-between">
                  <span className="font-medium">{label}</span>
                  <div className="flex items-center gap-4">
                    <Button
                      variant="outline"
                      size="icon"
                      className="h-9 w-9"
                      disabled={
                        (formData[key as keyof typeof formData] as number) <= 1
                      }
                      onClick={() =>
                        updateField(
                          key,
                          Math.max(
                            1,
                            (formData[key as keyof typeof formData] as number) -
                              1,
                          ),
                        )
                      }
                    >
                      -
                    </Button>
                    <span className="w-8 text-center font-medium">
                      {formData[key as keyof typeof formData] as number}
                    </span>
                    <Button
                      variant="outline"
                      size="icon"
                      className="h-9 w-9"
                      disabled={
                        (formData[key as keyof typeof formData] as number) >=
                        max
                      }
                      onClick={() =>
                        updateField(
                          key,
                          Math.min(
                            max,
                            (formData[key as keyof typeof formData] as number) +
                              1,
                          ),
                        )
                      }
                    >
                      +
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Step 3: Amenities */}
          {step === 3 && (
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
              {AMENITIES.map((amenity) => (
                <button
                  key={amenity.value}
                  onClick={() => toggleAmenity(amenity.value)}
                  className={cn(
                    "flex items-center gap-2 rounded-lg border p-3 text-left transition hover:border-primary",
                    formData.amenities.includes(amenity.value) &&
                      "border-primary bg-primary/5 ring-1 ring-primary",
                  )}
                >
                  <span className="text-sm font-medium">{amenity.label}</span>
                </button>
              ))}
            </div>
          )}

          {/* Step 4: Pricing */}
          {step === 4 && (
            <div className="space-y-6">
              <div className="space-y-2">
                <Label>Price per night (in cents) *</Label>
                <Input
                  type="number"
                  value={formData.price}
                  onChange={(e) =>
                    updateField("price", parseInt(e.target.value) || 0)
                  }
                  placeholder="10000"
                />
                <p className="text-sm text-muted-foreground">
                  ${(formData.price / 100).toFixed(2)} per night
                </p>
              </div>
              <div className="space-y-2">
                <Label>Cleaning fee (in cents)</Label>
                <Input
                  type="number"
                  value={formData.cleaningFee}
                  onChange={(e) =>
                    updateField("cleaningFee", parseInt(e.target.value) || 0)
                  }
                  placeholder="5000"
                />
                <p className="text-sm text-muted-foreground">
                  ${(formData.cleaningFee / 100).toFixed(2)} cleaning fee
                </p>
              </div>
            </div>
          )}

          {/* Step 5: Description */}
          {step === 5 && (
            <div className="space-y-4">
              <div className="space-y-2">
                <Label>Title *</Label>
                <Input
                  value={formData.title}
                  onChange={(e) => updateField("title", e.target.value)}
                  placeholder="e.g. Cozy beachfront cabin with stunning ocean views"
                  maxLength={100}
                />
                <p className="text-xs text-muted-foreground">
                  {formData.title.length}/100 characters
                </p>
              </div>
              <div className="space-y-2">
                <Label>Description *</Label>
                <textarea
                  value={formData.description}
                  onChange={(e) => updateField("description", e.target.value)}
                  placeholder="Describe your property in detail — what makes it special, the neighborhood, nearby attractions..."
                  rows={8}
                  maxLength={5000}
                  className="w-full rounded-md border bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                />
                <p className="text-xs text-muted-foreground">
                  {formData.description.length}/5000 characters (min 20)
                </p>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Navigation */}
      <div className="mt-6 flex items-center justify-between">
        <Button
          variant="ghost"
          onClick={() => step > 0 && setStep(step - 1)}
          disabled={step === 0}
        >
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back
        </Button>

        {step < STEPS.length - 1 ? (
          <Button onClick={() => setStep(step + 1)} disabled={!canProceed()}>
            Next
            <ArrowRight className="ml-2 h-4 w-4" />
          </Button>
        ) : (
          <Button onClick={handleSubmit} disabled={!canProceed() || isLoading}>
            {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            Create listing
          </Button>
        )}
      </div>
    </div>
  );
}
