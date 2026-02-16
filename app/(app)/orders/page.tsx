"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { ColumnDef } from "@tanstack/react-table";
import { listOrders, updateStatus } from "@/services/orders.service";
import type { Order, OrderStatus } from "@/types";
import { DataTable } from "@/components/data-table/data-table";
import { StatusPill } from "@/components/shared/status-pill";
import { MoneyText } from "@/components/shared/money-text";
import { DateText } from "@/components/shared/date-text";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { getOrderStatusLabel } from "@/lib/order-status";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { setDateRange, setSearch, setServiceType, setStatus } from "@/store/slices/ordersSlice";
import { toast } from "sonner";

const statusOptions: OrderStatus[] = [
  "RECEIVED",
  "WASHING",
  "DRYING",
  "FINISHING",
  "READY",
  "DELIVERING",
  "PICKED_UP",
  "COMPLETED",
  "CANCELLED"
];

export default function OrdersPage() {
  const dispatch = useAppDispatch();
  const filters = useAppSelector((state) => state.orders);
  const activeOutlet = useAppSelector((state) => state.ui.activeOutlet);
  const [orders, setOrders] = useState<Order[] | null>(null);
  const [openStatus, setOpenStatus] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [statusValue, setStatusValue] = useState<OrderStatus>("RECEIVED");
  const [updatingStatus, setUpdatingStatus] = useState(false);

  const canSaveStatus =
    !!selectedOrder &&
    selectedOrder.paymentStatus === "PAID" &&
    statusValue !== selectedOrder.status &&
    !updatingStatus;

  useEffect(() => {
    listOrders({
      search: filters.search,
      status: filters.status,
      serviceType: filters.serviceType,
      outletId: activeOutlet ?? undefined,
      dateFrom: filters.dateFrom,
      dateTo: filters.dateTo
    }).then((data) => setOrders(data));
  }, [filters, activeOutlet]);

  const columns: ColumnDef<Order>[] = useMemo(
    () => [
      { accessorKey: "code", header: "Kode" },
      {
        accessorKey: "status",
        header: "Status",
        cell: ({ row }) => <StatusPill status={row.original.status} />
      },
      {
        accessorKey: "serviceType",
        header: "Layanan"
      },
      {
        accessorKey: "total",
        header: "Total",
        cell: ({ row }) => <MoneyText value={row.original.total} />
      },
      {
        accessorKey: "createdAt",
        header: "Dibuat",
        cell: ({ row }) => <DateText value={row.original.createdAt} />
      },
      {
        id: "actions",
        header: "Aksi",
        cell: ({ row }) => (
          <div className="flex flex-wrap gap-2">
            <Link href={`/orders/${row.original.id}`}>
              <Button size="sm" variant="outline">Detail</Button>
            </Link>
            <Button
              size="sm"
              disabled={row.original.paymentStatus !== "PAID"}
              title={row.original.paymentStatus !== "PAID" ? "Status hanya bisa diubah setelah pembayaran lunas" : undefined}
              onClick={() => {
                setSelectedOrder(row.original);
                setStatusValue(row.original.status);
                setOpenStatus(true);
              }}
            >
              Update Status
            </Button>
            {row.original.paymentStatus === "PAID" ? (
              <Link href={`/orders/${row.original.id}/print`}>
                <Button size="sm" variant="secondary">Print Label</Button>
              </Link>
            ) : (
              <Button size="sm" variant="secondary" disabled title="Pembayaran belum selesai">
                Print Label
              </Button>
            )}
          </div>
        )
      }
    ],
    []
  );

  return (
    <div className="space-y-6 animate-enter">
      <div className="page-header flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900 md:text-3xl">Orders</h1>
          <p className="text-sm text-muted-foreground">Kelola order laundry dari berbagai outlet dengan workflow lebih rapi.</p>
        </div>
        <Link href="/orders/new">
          <Button>+ Order Baru</Button>
        </Link>
      </div>

      <div className="premium-panel grid gap-3 rounded-[10px] p-4 md:grid-cols-2 xl:grid-cols-12">
        <div className="xl:col-span-4">
          <Input
            placeholder="Cari kode / nama / telp"
            value={filters.search}
            onChange={(event) => dispatch(setSearch(event.target.value))}
          />
        </div>
        <div className="xl:col-span-2">
          <Select
            value={filters.status ?? "ALL"}
            onValueChange={(value) => dispatch(setStatus(value === "ALL" ? undefined : (value as OrderStatus)))}
          >
            <SelectTrigger>
              <SelectValue placeholder="Status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="ALL">Semua Status</SelectItem>
              {statusOptions.map((status) => (
                <SelectItem key={status} value={status}>
                  {getOrderStatusLabel(status)}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="xl:col-span-2">
          <Select
            value={filters.serviceType ?? "ALL"}
            onValueChange={(value) =>
              dispatch(setServiceType(value === "ALL" ? undefined : (value as "KILOAN" | "SATUAN")))
            }
          >
            <SelectTrigger>
              <SelectValue placeholder="Service Type" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="ALL">Semua Layanan</SelectItem>
              <SelectItem value="KILOAN">Kiloan</SelectItem>
              <SelectItem value="SATUAN">Satuan</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div className="min-w-0 md:col-span-2 xl:col-span-4">
          <div className="grid min-w-0 grid-cols-1 gap-2 sm:grid-cols-2">
            <Input
              type="date"
              className="min-w-0"
              value={filters.dateFrom ?? ""}
              onChange={(event) => dispatch(setDateRange({ from: event.target.value, to: filters.dateTo }))}
            />
            <Input
              type="date"
              className="min-w-0"
              value={filters.dateTo ?? ""}
              onChange={(event) => dispatch(setDateRange({ from: filters.dateFrom, to: event.target.value }))}
            />
          </div>
        </div>
      </div>

      {!orders ? (
        <div className="premium-panel rounded-[10px] p-10 text-center text-sm text-muted-foreground">Memuat orders...</div>
      ) : (
        <DataTable columns={columns} data={orders} searchKey="code" />
      )}

      <Dialog open={openStatus} onOpenChange={setOpenStatus}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Update Status</DialogTitle>
          </DialogHeader>
          <Select
            value={statusValue}
            disabled={selectedOrder?.paymentStatus !== "PAID"}
            onValueChange={(value) => setStatusValue(value as OrderStatus)}
          >
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {statusOptions.map((status) => (
                <SelectItem key={status} value={status}>
                  {getOrderStatusLabel(status)}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <DialogFooter>
            <Button variant="outline" onClick={() => setOpenStatus(false)}>
              Batal
            </Button>
            <Button
              disabled={!canSaveStatus}
              onClick={async () => {
                if (!selectedOrder || !canSaveStatus) return;
                setUpdatingStatus(true);
                try {
                  const updated = await updateStatus(selectedOrder.id, statusValue);
                  if (!updated) {
                    toast.error("Status belum bisa diubah sebelum pembayaran lunas");
                    return;
                  }
                  toast.success(`Status ${selectedOrder.code} diperbarui.`);
                  setOpenStatus(false);
                  listOrders().then((data) => setOrders(data));
                } catch {
                  toast.error("Gagal memperbarui status");
                } finally {
                  setUpdatingStatus(false);
                }
              }}
            >
              {updatingStatus ? "Menyimpan..." : "Simpan"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
