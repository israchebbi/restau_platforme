import type { OrderStatus } from "../types";

export const STATUS_STYLES: Record<
  OrderStatus,
  { label: string; bg: string; fg: string }
> = {
  PENDING: { label: "Received", bg: "#fef3c7", fg: "#92400e" },
  CONFIRMED: { label: "Confirmed", bg: "#e0f2fe", fg: "#075985" },
  PREPARING: { label: "Preparing", bg: "#e0f2fe", fg: "#075985" },
  READY: { label: "Ready", bg: "#ede9fe", fg: "#5b21b6" },
  ACCEPTED: { label: "Driver assigned", bg: "#ede9fe", fg: "#5b21b6" },
  PICKED_UP: { label: "Picked up", bg: "#ede9fe", fg: "#5b21b6" },
  DELIVERING: { label: "On the way", bg: "#ede9fe", fg: "#5b21b6" },
  DELIVERED: { label: "Delivered", bg: "#dcfce7", fg: "#15803d" },
  CANCELLED: { label: "Cancelled", bg: "#fee2e2", fg: "#b91c1c" },
};

export const TIMELINE: { status: OrderStatus; label: string }[] = [
  { status: "PENDING", label: "Order received" },
  { status: "CONFIRMED", label: "Confirmed by the restaurant" },
  { status: "PREPARING", label: "Being prepared" },
  { status: "READY", label: "Ready, waiting for a driver" },
  { status: "ACCEPTED", label: "Driver assigned" },
  { status: "PICKED_UP", label: "Picked up at the restaurant" },
  { status: "DELIVERING", label: "On the way to you" },
  { status: "DELIVERED", label: "Delivered" },
];

export const isActive = (status: OrderStatus) =>
  status !== "DELIVERED" && status !== "CANCELLED";

// The server only accepts a client cancellation at these two statuses
export const isCancellable = (status: OrderStatus) =>
  status === "PENDING" || status === "CONFIRMED";