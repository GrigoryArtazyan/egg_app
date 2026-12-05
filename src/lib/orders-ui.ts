import { parsePickupLong } from "@/lib/order-utils";

export const STATUS_LABEL: Record<string, string> = {
  pending: "Ready for pickup",
  confirmed: "Ready for pickup",
  picked_up: "Picked up",
  cancelled: "Cancelled",
};

export function isUpcoming(order: { status: string; pickup_date: string }, today = new Date()) {
  const status = order.status;
  if (status === "cancelled" || status === "picked_up") return false;
  const pickup = parsePickupLong(order.pickup_date);
  if (!pickup) return status === "pending" || status === "confirmed";
  const start = new Date(today.getFullYear(), today.getMonth(), today.getDate());
  return pickup >= start;
}

export function displayStatus(order: { status: string; pickup_date: string }) {
  if (isUpcoming(order)) return STATUS_LABEL[order.status] ?? STATUS_LABEL.pending;
  if (order.status === "cancelled") return STATUS_LABEL.cancelled;
  return STATUS_LABEL.picked_up;
}

export function formatPlaced(createdAt: string) {
  if (!createdAt) return "";
  const d = new Date(createdAt);
  if (Number.isNaN(d.getTime())) return createdAt.slice(0, 10);
  return d.toLocaleDateString("en-CA", { month: "short", day: "numeric", timeZone: "America/Vancouver" });
}