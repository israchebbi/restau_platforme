export type Role = "SUPER_ADMIN" | "RESTAURANT" | "CLIENT" | "DRIVER";

export interface User {
  id: number;
  name: string;
  email: string;
  phone: string;
  role: Role;
}

export interface AuthResponse {
  user: User;
  token: string;
}
export type DriverStatus = "PENDING" | "APPROVED" | "REJECTED";

export interface DriverProfile {
  id: number;
  userId: number;
  available: boolean;
  vehicle: string | null;
  status: DriverStatus;
  user: { id: number; name: string; email: string; phone: string };
}
export type PaymentMode = "CASH" | "ONLINE";

export interface AvailableOrder {
  id: number;
  total: number;
  deliveryFee: number;
  paymentMode: PaymentMode;
  createdAt: string;
  restaurant: {
    name: string;
    address: string;
    latitude: number;
    longitude: number;
  };
}
export type OrderStatus =
  | "PENDING"
  | "CONFIRMED"
  | "PREPARING"
  | "READY"
  | "ACCEPTED"
  | "PICKED_UP"
  | "DELIVERING"
  | "DELIVERED"
  | "CANCELLED";

// Full order, as seen by the driver who accepted it
export interface DeliveryOrder {
  id: number;
  status: OrderStatus;
  paymentMode: PaymentMode;
  total: number;
  deliveryFee: number;
  address: string;
  latitude: number;
  longitude: number;
  phone: string;
  createdAt: string;
  items: { id: number; quantity: number; price: number; dish: { name: string } }[];
  restaurant: {
    id: number;
    name: string;
    address: string;
    latitude: number;
    longitude: number;
  };
  client: { id: number; name: string; phone: string };
  payment: { status: "PENDING" | "PAID" | "FAILED" } | null;
}

// One row of the driver's list of deliveries
export interface DeliverySummary {
  id: number;
  status: OrderStatus;
  paymentMode: PaymentMode;
  total: number;
  deliveryFee: number;
  address: string;
  createdAt: string;
  restaurant: { name: string; address: string };
  client: { name: string; phone: string };
}