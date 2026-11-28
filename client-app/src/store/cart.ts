import { create } from "zustand";
import type { Dish } from "../types";

const MAX_QUANTITY = 50; // same limit as the API

export interface CartLine {
  dish: Dish;
  quantity: number;
}

interface CartState {
  restaurantId: number | null;
  restaurantName: string;
  lines: CartLine[];
  add: (restaurant: { id: number; name: string }, dish: Dish) => void;
  increase: (dishId: number) => void;
  decrease: (dishId: number) => void;
  remove: (dishId: number) => void;
  clear: () => void;
}

const EMPTY = { restaurantId: null, restaurantName: "", lines: [] as CartLine[] };

export const useCartStore = create<CartState>((set) => ({
  ...EMPTY,

  add: (restaurant, dish) =>
    set((state) => {
      // A cart holds dishes from a single restaurant: the screen empties it first
      if (state.restaurantId !== null && state.restaurantId !== restaurant.id) {
        return state;
      }
      const exists = state.lines.some((line) => line.dish.id === dish.id);
      const lines = exists
        ? state.lines.map((line) =>
            line.dish.id === dish.id
              ? { ...line, quantity: Math.min(line.quantity + 1, MAX_QUANTITY) }
              : line
          )
        : [...state.lines, { dish, quantity: 1 }];
      return { restaurantId: restaurant.id, restaurantName: restaurant.name, lines };
    }),

  increase: (dishId) =>
    set((state) => ({
      lines: state.lines.map((line) =>
        line.dish.id === dishId
          ? { ...line, quantity: Math.min(line.quantity + 1, MAX_QUANTITY) }
          : line
      ),
    })),

  decrease: (dishId) =>
    set((state) => {
      const lines = state.lines
        .map((line) =>
          line.dish.id === dishId ? { ...line, quantity: line.quantity - 1 } : line
        )
        .filter((line) => line.quantity > 0);
      return lines.length === 0 ? { ...EMPTY } : { lines };
    }),

  remove: (dishId) =>
    set((state) => {
      const lines = state.lines.filter((line) => line.dish.id !== dishId);
      return lines.length === 0 ? { ...EMPTY } : { lines };
    }),

  clear: () => set({ ...EMPTY }),
}));

export const cartCount = (state: CartState) =>
  state.lines.reduce((sum, line) => sum + line.quantity, 0);

export const cartSubtotal = (state: CartState) =>
  state.lines.reduce((sum, line) => sum + line.dish.price * line.quantity, 0);