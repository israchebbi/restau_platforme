import { useQuery } from "@tanstack/react-query";
import { api } from "../api/client";
import type { RestaurantMenu } from "../types";

export function useRestaurantMenu(id: number) {
  return useQuery({
    queryKey: ["restaurant", id],
    queryFn: async () =>
      (await api.get<RestaurantMenu>(`/api/restaurants/${id}`)).data,
    enabled: Number.isInteger(id),
  });
}