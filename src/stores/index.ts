import { create } from "zustand";
import type { FilterState, DateRange } from "@/types";

interface SearchStore {
  filters: FilterState;
  dateRange: DateRange | null;
  isFilterOpen: boolean;
  setFilters: (filters: Partial<FilterState>) => void;
  setDateRange: (range: DateRange | null) => void;
  setFilterOpen: (open: boolean) => void;
  resetFilters: () => void;
}

const defaultFilters: FilterState = {
  sortBy: "newest",
};

export const useSearchStore = create<SearchStore>((set) => ({
  filters: defaultFilters,
  dateRange: null,
  isFilterOpen: false,
  setFilters: (filters) =>
    set((state) => ({
      filters: { ...state.filters, ...filters },
    })),
  setDateRange: (range) => set({ dateRange: range }),
  setFilterOpen: (open) => set({ isFilterOpen: open }),
  resetFilters: () =>
    set({
      filters: defaultFilters,
      dateRange: null,
    }),
}));

// ━━━ Auth Modal Store ━━━

interface AuthModalStore {
  isOpen: boolean;
  view: "login" | "register";
  open: (view?: "login" | "register") => void;
  close: () => void;
  setView: (view: "login" | "register") => void;
}

export const useAuthModal = create<AuthModalStore>((set) => ({
  isOpen: false,
  view: "login",
  open: (view = "login") => set({ isOpen: true, view }),
  close: () => set({ isOpen: false }),
  setView: (view) => set({ view }),
}));

// ━━━ Map Store ━━━

interface MapStore {
  center: [number, number];
  zoom: number;
  selectedPropertyId: string | null;
  setCenter: (center: [number, number]) => void;
  setZoom: (zoom: number) => void;
  setSelectedProperty: (id: string | null) => void;
}

export const useMapStore = create<MapStore>((set) => ({
  center: [0, 20],
  zoom: 2,
  selectedPropertyId: null,
  setCenter: (center) => set({ center }),
  setZoom: (zoom) => set({ zoom }),
  setSelectedProperty: (id) => set({ selectedPropertyId: id }),
}));
