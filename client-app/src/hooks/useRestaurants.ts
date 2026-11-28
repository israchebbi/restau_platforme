import { useQuery } from "@tanstack/react-query";
import { api } from "../api/client";
import type { Restaurant } from "../types";

export function useRestaurants() {
  return useQuery({
    queryKey: ["restaurants"],
    queryFn: async () => (await api.get<Restaurant[]>("/api/restaurants")).data,
  });
}