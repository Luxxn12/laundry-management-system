"use client";

import { useEffect, useState } from "react";
import { RoleGuard } from "@/components/layout/role-guard";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { getRevenueTrend, getReportByOutlet, getReportByServiceType } from "@/services/reports.service";
import { ResponsiveContainer, LineChart, Line, CartesianGrid, XAxis, YAxis, Tooltip, BarChart, Bar, PieChart, Pie, Cell } from "recharts";

const pieColors = ["#2563eb", "#0ea5e9", "#14b8a6", "#f59e0b"];

export default function ReportsPage() {
  const [trend, setTrend] = useState<{ date: string; total: number }[]>([]);
  const [byOutlet, setByOutlet] = useState<{ outlet: string; revenue: number }[]>([]);
  const [byService, setByService] = useState<{ serviceType: string; revenue: number }[]>([]);

  useEffect(() => {
    getRevenueTrend(30).then(setTrend);
    getReportByOutlet().then(setByOutlet);
    getReportByServiceType().then(setByService);
  }, []);

  function exportCsv() {
    const header = "date,total";
    const rows = trend.map((row) => `${row.date},${row.total}`).join("\n");
    const csv = `${header}\n${rows}`;
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "report.csv";
    link.click();
    URL.revokeObjectURL(url);
  }

  return (
    <RoleGuard allowed={["ADMIN", "SUPERVISOR"]}>
      <div className="space-y-6 animate-enter">
        <div className="page-header flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-semibold tracking-tight text-slate-900 md:text-3xl">Reports</h1>
            <p className="text-sm text-muted-foreground">Analisa pendapatan dan breakdown.</p>
          </div>
          <Button onClick={exportCsv} variant="outline">Export CSV</Button>
        </div>

        <Card>
          <CardHeader>
            <CardTitle className="text-sm">Pendapatan Bulanan (30 Hari)</CardTitle>
          </CardHeader>
          <CardContent className="h-[280px]">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={trend}>
                <CartesianGrid strokeDasharray="3 3" stroke="#dbeafe" />
                <XAxis dataKey="date" />
                <YAxis />
                <Tooltip />
                <Line type="monotone" dataKey="total" stroke="#2563eb" strokeWidth={2.4} />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <div className="grid gap-6 lg:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle className="text-sm">Breakdown by Outlet</CardTitle>
            </CardHeader>
            <CardContent className="h-[260px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={byOutlet}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#dbeafe" />
                  <XAxis dataKey="outlet" />
                  <YAxis />
                  <Tooltip />
                  <Bar dataKey="revenue" fill="#14b8a6" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle className="text-sm">Breakdown by Service Type</CardTitle>
            </CardHeader>
            <CardContent className="h-[260px]">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={byService} dataKey="revenue" nameKey="serviceType" outerRadius={90}>
                    {byService.map((entry, index) => (
                      <Cell key={entry.serviceType} fill={pieColors[index % pieColors.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </div>
      </div>
    </RoleGuard>
  );
}
