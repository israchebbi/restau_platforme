import type { DeliverySummary } from "../types";

const sameDay = (a: Date, b: Date) =>
  a.getFullYear() === b.getFullYear() &&
  a.getMonth() === b.getMonth() &&
  a.getDate() === b.getDate();

const round2 = (value: number) => Math.round(value * 100) / 100;

// Earnings = delivery fees of the completed deliveries
export function computeEarnings(deliveries: DeliverySummary[], now = new Date()) {
  let count = 0;
  let todayCount = 0;
  let total = 0;
  let today = 0;
  let cash = 0;

  for (const delivery of deliveries) {
    if (delivery.status !== "DELIVERED") continue;

    const fee = Number(delivery.deliveryFee) || 0;
    count += 1;
    total += fee;

    if (sameDay(new Date(delivery.createdAt), now)) {
      todayCount += 1;
      today += fee;
    }
    if (delivery.paymentMode === "CASH") {
      cash += Number(delivery.total) || 0;
    }
  }

  return {
    count,
    todayCount,
    total: round2(total),
    today: round2(today),
    cash: round2(cash),
  };
}