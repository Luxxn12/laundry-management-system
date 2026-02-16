import { Badge } from "@/components/ui/badge";
import type { OrderStatus } from "@/types";
import { cn } from "@/lib/utils";
import { getOrderStatusLabel } from "@/lib/order-status";

const statusStyles: Record<OrderStatus, string> = {
  RECEIVED: "border border-slate-300 bg-slate-100 text-slate-700",
  WASHING: "border border-blue-200 bg-blue-50 text-blue-700",
  DRYING: "border border-cyan-200 bg-cyan-50 text-cyan-700",
  FINISHING: "border border-indigo-200 bg-indigo-50 text-indigo-700",
  READY: "border border-emerald-200 bg-emerald-50 text-emerald-700",
  DELIVERING: "border border-amber-200 bg-amber-50 text-amber-700",
  PICKED_UP: "border border-teal-200 bg-teal-50 text-teal-700",
  COMPLETED: "border border-emerald-300 bg-emerald-100 text-emerald-800",
  CANCELLED: "border border-rose-200 bg-rose-50 text-rose-700"
};

export function StatusPill({ status }: { status: OrderStatus }) {
  return <Badge className={cn("font-bold tracking-[0.07em]", statusStyles[status])}>{getOrderStatusLabel(status)}</Badge>;
}
