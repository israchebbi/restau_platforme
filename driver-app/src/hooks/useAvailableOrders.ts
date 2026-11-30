import { useQuery } from "@tanstack/react-query";
import { api } from "../api/client";
import type { AvailableOrder } from "../types";

export function useAvailableOrders(enabled: boolean) {
  return useQuery({
    queryKey: ["available-orders"],
    queryFn: async () =>
      (await api.get<AvailableOrder[]>("/api/orders/available")).data,
    enabled,
  });
}