import type { OrderStatus } from "@/types";

export const ORDER_STATUS_LABELS: Record<OrderStatus, string> = {
  RECEIVED: "Diterima",
  WASHING: "Dicuci",
  DRYING: "Dikeringkan",
  FINISHING: "Disetrika / Finishing",
  READY: "Siap Diambil",
  DELIVERING: "Sedang Dikirim",
  PICKED_UP: "Sudah Diambil",
  COMPLETED: "Selesai",
  CANCELLED: "Dibatalkan"
};

export function getOrderStatusLabel(status: OrderStatus | string) {
  if (Object.prototype.hasOwnProperty.call(ORDER_STATUS_LABELS, status)) {
    return ORDER_STATUS_LABELS[status as OrderStatus];
  }
  return status.replace(/_/g, " ");
}
