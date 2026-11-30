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