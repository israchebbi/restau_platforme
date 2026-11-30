import { create } from "zustand";
import type { Coords } from "../lib/geo";

interface LocationState {
  coords: Coords | null;
  setCoords: (coords: Coords | null) => void;
}

export const useLocationStore = create<LocationState>((set) => ({
  coords: null,
  setCoords: (coords) => set({ coords }),
}));