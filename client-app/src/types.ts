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
export interface Dish {
  id: number;
  name: string;
  description: string | null;
  price: number;
  image: string | null;
  available: boolean;
  categoryId: number;
}

export interface Category {
  id: number;
  name: string;
  dishes: Dish[];
}

export interface RestaurantMenu extends Restaurant {
  categories: Category[];
}

export type PaymentMode = "CASH" | "ONLINE";

export interface PlacedOrder {
  id: number;
  total: number;
  paymentMode: PaymentMode;
}