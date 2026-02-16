"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ColumnDef } from "@tanstack/react-table";
import { listCustomers } from "@/services/customers.service";
import type { Customer } from "@/types";
import { DataTable } from "@/components/data-table/data-table";
import { Button } from "@/components/ui/button";

export default function CustomersPage() {
  const [customers, setCustomers] = useState<Customer[] | null>(null);

  useEffect(() => {
    listCustomers().then(setCustomers);
  }, []);

  const columns: ColumnDef<Customer>[] = [
    { accessorKey: "name", header: "Nama" },
    { accessorKey: "phone", header: "No. Telp" },
    { accessorKey: "address", header: "Alamat" },
    {
      id: "actions",
      header: "Aksi",
      cell: ({ row }) => (
        <Link href={`/customers/${row.original.id}`}>
          <Button size="sm" variant="outline">Detail</Button>
        </Link>
      )
    }
  ];

  return (
    <div className="space-y-6 animate-enter">
      <div className="page-header">
        <h1 className="text-2xl font-semibold tracking-tight text-slate-900 md:text-3xl">Customers</h1>
        <p className="text-sm text-muted-foreground">CRM pelanggan.</p>
      </div>
      {!customers ? (
        <div className="premium-panel rounded-[10px] p-10 text-center text-sm text-muted-foreground">Memuat data...</div>
      ) : (
        <DataTable columns={columns} data={customers} searchKey="name" />
      )}
    </div>
  );
}
