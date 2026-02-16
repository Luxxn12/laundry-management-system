"use client";

import { useEffect, useMemo, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { DataTable } from "@/components/data-table/data-table";
import { StatusPill } from "@/components/shared/status-pill";
import { MoneyText } from "@/components/shared/money-text";
import { LoadingSkeleton } from "@/components/shared/loading-skeleton";
import { listOrders } from "@/services/orders.service";
import { getRevenueTrend, getStatusBreakdown } from "@/services/reports.service";
import type { Order } from "@/types";
import { formatCurrency } from "@/lib/utils";
import { getOrderStatusLabel } from "@/lib/order-status";
import { ColumnDef } from "@tanstack/react-table";
import { ResponsiveContainer, CartesianGrid, XAxis, YAxis, Tooltip, PieChart, Pie, Cell, BarChart, Bar } from "recharts";

const pieColors = ["#2563eb", "#0ea5e9", "#14b8a6", "#22c55e", "#f59e0b", "#f97316", "#ef4444"];

export default function DashboardPage() {
  const [orders, setOrders] = useState<Order[] | null>(null);
  const [trend, setTrend] = useState<{ date: string; total: number }[]>([]);
  const [breakdown, setBreakdown] = useState<{ status: string; value: number }[]>([]);

  useEffect(() => {
    listOrders().then((data) => setOrders(data));
    getRevenueTrend(7).then(setTrend);
    getStatusBreakdown().then(setBreakdown);
  }, []);

  const kpis = useMemo(() => {
    if (!orders) return null;
    const today = new Date().toISOString().slice(0, 10);
    const todayOrders = orders.filter((order) => order.createdAt.slice(0, 10) === today);
    const inProcess = orders.filter((order) => ["RECEIVED", "WASHING", "DRYING", "FINISHING"].includes(order.status));
    const completed = orders.filter((order) => ["COMPLETED", "PICKED_UP", "READY"].includes(order.status));
    const todayRevenue = todayOrders.reduce((sum, order) => sum + order.total, 0);
    return {
      todayOrders: todayOrders.length,
      inProcess: inProcess.length,
      completed: completed.length,
      todayRevenue,
      avgTurnaround: 2.3
    };
  }, [orders]);

  const columns: ColumnDef<Order>[] = [
    { accessorKey: "code", header: "Kode" },
    {
      accessorKey: "status",
      header: "Status",
      cell: ({ row }) => <StatusPill status={row.original.status} />
    },
    {
      accessorKey: "total",
      header: "Total",
      cell: ({ row }) => <MoneyText value={row.original.total} />
    },
    {
      accessorKey: "createdAt",
      header: "Dibuat",
      cell: ({ row }) => new Date(row.original.createdAt).toLocaleDateString("id-ID")
    }
  ];

  const breakdownWithLabels = useMemo(
    () => breakdown.map((entry) => ({ ...entry, label: getOrderStatusLabel(entry.status) })),
    [breakdown]
  );

  if (!orders) {
    return <LoadingSkeleton />;
  }

  return (
    <div className="space-y-6 animate-enter">
      <div className="page-header">
        <h1 className="text-2xl font-semibold tracking-tight text-slate-900 md:text-3xl">Dashboard Operasional</h1>
        <p className="mt-1 text-sm text-muted-foreground">Pantau performa harian, revenue, dan progres order dari seluruh outlet.</p>
      </div>
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-5">
        <Card className="metric-card">
          <CardHeader>
            <CardTitle className="text-sm text-muted-foreground">Total Order Hari Ini</CardTitle>
          </CardHeader>
          <CardContent className="text-3xl font-semibold tracking-tight">{kpis?.todayOrders}</CardContent>
        </Card>
        <Card className="metric-card">
          <CardHeader>
            <CardTitle className="text-sm text-muted-foreground">Order Dalam Proses</CardTitle>
          </CardHeader>
          <CardContent className="text-3xl font-semibold tracking-tight">{kpis?.inProcess}</CardContent>
        </Card>
        <Card className="metric-card">
          <CardHeader>
            <CardTitle className="text-sm text-muted-foreground">Order Selesai</CardTitle>
          </CardHeader>
          <CardContent className="text-3xl font-semibold tracking-tight">{kpis?.completed}</CardContent>
        </Card>
        <Card className="metric-card">
          <CardHeader>
            <CardTitle className="text-sm text-muted-foreground">Pendapatan Hari Ini</CardTitle>
          </CardHeader>
          <CardContent className="text-3xl font-semibold tracking-tight">{formatCurrency(kpis?.todayRevenue ?? 0)}</CardContent>
        </Card>
        <Card className="metric-card">
          <CardHeader>
            <CardTitle className="text-sm text-muted-foreground">Avg Turnaround Time</CardTitle>
          </CardHeader>
          <CardContent className="text-3xl font-semibold tracking-tight">{kpis?.avgTurnaround} hari</CardContent>
        </Card>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle className="text-sm">Pendapatan 7 Hari</CardTitle>
          </CardHeader>
          <CardContent className="h-[280px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={trend}>
                <CartesianGrid strokeDasharray="3 3" stroke="#dbeafe" />
                <XAxis dataKey="date" />
                <YAxis />
                <Tooltip />
                <Bar dataKey="total" fill="#2563eb" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="text-sm">Breakdown Status</CardTitle>
          </CardHeader>
          <CardContent className="h-[280px]">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={breakdownWithLabels} dataKey="value" nameKey="label" innerRadius={50} outerRadius={90} paddingAngle={4}>
                  {breakdownWithLabels.map((entry, index) => (
                    <Cell key={entry.status} fill={pieColors[index % pieColors.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-sm">Order Terbaru</CardTitle>
        </CardHeader>
        <CardContent>
          <DataTable columns={columns} data={[...orders].slice(0, 10)} />
        </CardContent>
      </Card>
    </div>
  );
}
