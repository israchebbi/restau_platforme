import { useQuery } from "@tanstack/react-query";
import { api } from "../api/client";
import type { DeliveryOrder, DeliverySummary } from "../types";

export function useMyDeliveries() {
  return useQuery({
    queryKey: ["my-deliveries"],
    queryFn: async () =>
      (await api.get<DeliverySummary[]>("/api/orders/driver/mine")).data,
  });
}

export function useDelivery(id: number) {
  return useQuery({
    queryKey: ["delivery", id],
    queryFn: async () => (await api.get<DeliveryOrder>(`/api/orders/${id}`)).data,
    enabled: Number.isInteger(id),
  });
}