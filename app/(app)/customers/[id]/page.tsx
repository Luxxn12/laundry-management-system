"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { getCustomerById } from "@/services/customers.service";
import { listOrders } from "@/services/orders.service";
import type { Customer, Order } from "@/types";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { DataTable } from "@/components/data-table/data-table";
import { ColumnDef } from "@tanstack/react-table";
import { StatusPill } from "@/components/shared/status-pill";
import { MoneyText } from "@/components/shared/money-text";

export default function CustomerDetailPage() {
  const params = useParams();
  const customerId = params?.id as string;
  const [customer, setCustomer] = useState<Customer | null>(null);
  const [orders, setOrders] = useState<Order[]>([]);

  useEffect(() => {
    getCustomerById(customerId).then(setCustomer);
    listOrders().then((data) => setOrders(data.filter((order) => order.customerId === customerId)));
  }, [customerId]);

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
    }
  ];

  if (!customer) {
    return <div className="premium-panel rounded-[10px] p-10 text-center text-sm text-muted-foreground">Memuat customer...</div>;
  }

  return (
    <div className="space-y-6 animate-enter">
      <div className="page-header">
        <h1 className="text-2xl font-semibold tracking-tight text-slate-900 md:text-3xl">{customer.name}</h1>
        <p className="text-sm text-muted-foreground">Profil customer dan riwayat order.</p>
      </div>

      <div className="grid gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="text-sm">Profil</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2 text-sm">
            <div>{customer.phone}</div>
            <div>{customer.address}</div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-sm">Riwayat Order</CardTitle>
        </CardHeader>
        <CardContent>
          <DataTable columns={columns} data={orders} />
        </CardContent>
      </Card>
    </div>
  );
}
