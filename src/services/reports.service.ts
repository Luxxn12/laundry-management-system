import { subDays, format } from "date-fns";
import { mockDb } from "@/mock";
import { withDelay } from "@/services/service-utils";

export async function getRevenueTrend(days = 7) {
  const data = Array.from({ length: days }).map((_, index) => {
    const date = subDays(new Date(), days - index - 1);
    const key = format(date, "yyyy-MM-dd");
    const total = mockDb.orders
      .filter((order) => order.createdAt.slice(0, 10) === key)
      .reduce((sum, order) => sum + order.total, 0);
    return { date: format(date, "dd MMM"), total };
  });
  return withDelay(data);
}

export async function getStatusBreakdown() {
  const map: Record<string, number> = {};
  mockDb.orders.forEach((order) => {
    map[order.status] = (map[order.status] ?? 0) + 1;
  });
  const data = Object.entries(map).map(([status, value]) => ({ status, value }));
  return withDelay(data);
}

export async function getReportSummary() {
  const totalOrders = mockDb.orders.length;
  const totalRevenue = mockDb.orders.reduce((sum, order) => sum + order.total, 0);
  const avgTurnaround = 2.4;
  return withDelay({ totalOrders, totalRevenue, avgTurnaround });
}

export async function getReportByOutlet() {
  const data = mockDb.outlets.map((outlet) => ({
    outlet: outlet.name,
    revenue: mockDb.orders
      .filter((order) => order.outletId === outlet.id)
      .reduce((sum, order) => sum + order.total, 0)
  }));
  return withDelay(data);
}

export async function getReportByServiceType() {
  const map = { KILOAN: 0, SATUAN: 0 };
  mockDb.orders.forEach((order) => {
    map[order.serviceType] += order.total;
  });
  return withDelay(
    Object.entries(map).map(([serviceType, revenue]) => ({ serviceType, revenue }))
  );
}
