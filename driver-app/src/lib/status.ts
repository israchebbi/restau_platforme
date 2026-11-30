import type { OrderStatus } from "../types";

// A delivery the driver still has to complete
export const isActiveStatus = (status: OrderStatus) =>
  status === "ACCEPTED" || status === "PICKED_UP" || status === "DELIVERING";

export const STATUS_LABELS: Record<OrderStatus, string> = {
  PENDING: "Received",
  CONFIRMED: "Confirmed",
  PREPARING: "Preparing",
  READY: "Ready for pickup",
  ACCEPTED: "Go to the restaurant",
  PICKED_UP: "Order picked up",
  DELIVERING: "On the way to the customer",
  DELIVERED: "Delivered",
  CANCELLED: "Cancelled",
};