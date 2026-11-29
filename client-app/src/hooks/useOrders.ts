import { useQuery } from "@tanstack/react-query";
import { api } from "../api/client";
import type { Order, OrderDetail } from "../types";

export function useOrders() {
  return useQuery({
    queryKey: ["orders"],
    queryFn: async () => (await api.get<Order[]>("/api/orders/my")).data,
  });
}

export function useOrder(id: number) {
  return useQuery({
    queryKey: ["order", id],
    queryFn: async () => (await api.get<OrderDetail>(`/api/orders/${id}`)).data,
    enabled: Number.isInteger(id),
  });
}