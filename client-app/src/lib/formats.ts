export const formatPrice = (value: number) => `${value.toFixed(2)} DT`;

export function formatDateTime(iso: string) {
  const date = new Date(iso);
  const day = date.toLocaleDateString([], { day: "numeric", month: "short" });
  const time = date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
  return `${day}, ${time}`;
}