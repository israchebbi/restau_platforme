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
export interface Restaurant {
  id: number;
  name: string;
  logo: string | null;
  address: string;
  latitude: number;
  longitude: number;
  cuisine: string;
  openingHours: string | null;
  isOpen: boolean;
}