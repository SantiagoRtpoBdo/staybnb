"use client";

import { useState, useRef, useEffect } from "react";
import { useRouter } from "next/navigation";
import { format } from "date-fns";
import { es } from "date-fns/locale";
import {
  MapPin,
  CalendarDays,
  Users,
  Search,
  Minus,
  Plus,
  X,
} from "lucide-react";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { Calendar } from "@/components/ui/calendar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import type { DateRange } from "react-day-picker";

const POPULAR_DESTINATIONS = [
  { name: "México", query: "Mexico" },
  { name: "España", query: "Spain" },
  { name: "Francia", query: "France" },
  { name: "Japón", query: "Japan" },
  { name: "Colombia", query: "Colombia" },
  { name: "Argentina", query: "Argentina" },
  { name: "Brasil", query: "Brazil" },
  { name: "Indonesia", query: "Indonesia" },
  { name: "Estados Unidos", query: "United States" },
  { name: "Reino Unido", query: "United Kingdom" },
  { name: "Australia", query: "Australia" },
  { name: "Emiratos Árabes", query: "UAE" },
];

type Step = "location" | "dates" | "guests";

interface SearchModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function SearchModal({ open, onOpenChange }: SearchModalProps) {
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);
  const [step, setStep] = useState<Step>("location");
  const [location, setLocation] = useState("");
  const [dateRange, setDateRange] = useState<DateRange | undefined>();
  const [guests, setGuests] = useState(1);

  // Focus input when location step shown
  useEffect(() => {
    if (open && step === "location") {
      setTimeout(() => inputRef.current?.focus(), 100);
    }
  }, [open, step]);

  // Reset on close
  useEffect(() => {
    if (!open) {
      setTimeout(() => {
        setStep("location");
        setLocation("");
        setDateRange(undefined);
        setGuests(1);
      }, 200);
    }
  }, [open]);

  const handleSearch = () => {
    const params = new URLSearchParams();
    if (location.trim()) params.set("city", location.trim());
    if (dateRange?.from) params.set("startDate", dateRange.from.toISOString());
    if (dateRange?.to) params.set("endDate", dateRange.to.toISOString());
    if (guests > 1) params.set("guests", String(guests));

    const query = params.toString();
    router.push(`/properties${query ? `?${query}` : ""}`);
    onOpenChange(false);
  };

  const selectDestination = (query: string) => {
    setLocation(query);
    setStep("dates");
  };

  const summaryParts: string[] = [];
  if (location) summaryParts.push(location);
  if (dateRange?.from)
    summaryParts.push(
      format(dateRange.from, "d MMM", { locale: es }) +
        (dateRange.to
          ? ` – ${format(dateRange.to, "d MMM", { locale: es })}`
          : ""),
    );
  if (guests > 1) summaryParts.push(`${guests} huéspedes`);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl gap-0 overflow-hidden p-0 sm:rounded-2xl">
        <DialogTitle className="sr-only">Buscar alojamientos</DialogTitle>

        {/* Step Tabs */}
        <div className="flex items-center border-b">
          <StepTab
            active={step === "location"}
            onClick={() => setStep("location")}
            icon={<MapPin className="h-4 w-4" />}
            label="Ubicación"
            value={location || "Anywhere"}
          />
          <StepTab
            active={step === "dates"}
            onClick={() => setStep("dates")}
            icon={<CalendarDays className="h-4 w-4" />}
            label="Fechas"
            value={
              dateRange?.from
                ? format(dateRange.from, "d MMM", { locale: es }) +
                  (dateRange.to
                    ? ` – ${format(dateRange.to, "d MMM", { locale: es })}`
                    : "")
                : "Any week"
            }
          />
          <StepTab
            active={step === "guests"}
            onClick={() => setStep("guests")}
            icon={<Users className="h-4 w-4" />}
            label="Huéspedes"
            value={guests > 1 ? `${guests} huéspedes` : "Add guests"}
          />
        </div>

        {/* Step Content */}
        <div className="min-h-[320px]">
          {/* LOCATION STEP */}
          {step === "location" && (
            <div className="p-6">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  ref={inputRef}
                  placeholder="Buscar por ciudad o país..."
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      if (location.trim()) setStep("dates");
                    }
                  }}
                  className="pl-9 text-base"
                />
                {location && (
                  <button
                    onClick={() => setLocation("")}
                    className="absolute right-3 top-1/2 -translate-y-1/2  text-muted-foreground hover:text-foreground"
                  >
                    <X className="h-4 w-4" />
                  </button>
                )}
              </div>

              <div className="mt-6">
                <p className="mb-3 text-sm font-medium text-muted-foreground">
                  Destinos populares
                </p>
                <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                  {POPULAR_DESTINATIONS.filter((d) =>
                    location
                      ? d.name.toLowerCase().includes(location.toLowerCase()) ||
                        d.query.toLowerCase().includes(location.toLowerCase())
                      : true,
                  ).map((dest) => (
                    <button
                      key={dest.query}
                      onClick={() => selectDestination(dest.query)}
                      className="flex items-center gap-2 rounded-lg border p-3 text-left text-sm transition hover:bg-accent"
                    >
                      <MapPin className="h-4 w-4 text-muted-foreground" />
                      {dest.name}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* DATES STEP */}
          {step === "dates" && (
            <div className="flex flex-col items-center p-4">
              <p className="mb-2 text-sm text-muted-foreground">
                Selecciona tus fechas de check-in y check-out
              </p>
              <Calendar
                mode="range"
                selected={dateRange}
                onSelect={setDateRange}
                numberOfMonths={2}
                disabled={{ before: new Date() }}
                className="rounded-lg"
              />
              <div className="mt-3 flex gap-2">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setDateRange(undefined)}
                >
                  Limpiar fechas
                </Button>
                <Button size="sm" onClick={() => setStep("guests")}>
                  Continuar
                </Button>
              </div>
            </div>
          )}

          {/* GUESTS STEP */}
          {step === "guests" && (
            <div className="p-6">
              <div className="flex items-center justify-between rounded-xl border p-6">
                <div>
                  <p className="font-medium">Huéspedes</p>
                  <p className="text-sm text-muted-foreground">
                    ¿Cuántas personas se hospedarán?
                  </p>
                </div>
                <div className="flex items-center gap-4">
                  <button
                    onClick={() => setGuests(Math.max(1, guests - 1))}
                    disabled={guests <= 1}
                    className="flex h-9 w-9 items-center justify-center rounded-full border transition hover:border-foreground disabled:cursor-not-allowed disabled:opacity-30"
                  >
                    <Minus className="h-4 w-4" />
                  </button>
                  <span className="w-8 text-center text-lg font-medium">
                    {guests}
                  </span>
                  <button
                    onClick={() => setGuests(Math.min(16, guests + 1))}
                    disabled={guests >= 16}
                    className="flex h-9 w-9 items-center justify-center rounded-full border transition hover:border-foreground disabled:cursor-not-allowed disabled:opacity-30"
                  >
                    <Plus className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between border-t px-6 py-4">
          <button
            onClick={() => {
              setLocation("");
              setDateRange(undefined);
              setGuests(1);
              setStep("location");
            }}
            className="text-sm font-medium underline underline-offset-4 hover:text-primary"
          >
            Limpiar todo
          </button>

          <Button
            onClick={handleSearch}
            className="gap-2 rounded-lg px-6"
            size="lg"
          >
            <Search className="h-4 w-4" />
            Buscar
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}

function StepTab({
  active,
  onClick,
  icon,
  label,
  value,
}: {
  active: boolean;
  onClick: () => void;
  icon: React.ReactNode;
  label: string;
  value: string;
}) {
  return (
    <button
      onClick={onClick}
      className={cn(
        "flex flex-1 flex-col items-center gap-0.5 border-b-2 px-4 py-3 text-center transition",
        active
          ? "border-primary text-foreground"
          : "border-transparent text-muted-foreground hover:text-foreground",
      )}
    >
      <span className="flex items-center gap-1.5 text-xs font-medium uppercase tracking-wide">
        {icon}
        {label}
      </span>
      <span className="text-sm">{value}</span>
    </button>
  );
}
