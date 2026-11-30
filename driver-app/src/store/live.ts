import { create } from "zustand";

interface LiveState {
  connected: boolean;
  setConnected: (connected: boolean) => void;
}

export const useLiveStore = create<LiveState>((set) => ({
  connected: false,
  setConnected: (connected) => set({ connected }),
}));