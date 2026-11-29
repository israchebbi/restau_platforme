// Must match DELIVERY_FEE in backend/src/modules/orders/orders.service.ts.
// The server computes the real total: this value is only an estimate shown in the cart.
export const DELIVERY_FEE = 3;

// Fallback position used by the "demo location" link at checkout (Tozeur centre)
export const DEFAULT_MAP_CENTER = { latitude: 33.9197, longitude: 8.1335 };