"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import QRCode from "react-qr-code";
import { getOrderById } from "@/services/orders.service";
import { getCustomerById } from "@/services/customers.service";
import { Button } from "@/components/ui/button";
import type { Customer, Order } from "@/types";
import { formatCurrency, formatDate } from "@/lib/utils";
import { getOrderStatusLabel } from "@/lib/order-status";

export default function OrderPrintPage() {
  const params = useParams();
  const orderId = params?.id as string;
  const [order, setOrder] = useState<Order | null>(null);
  const [customer, setCustomer] = useState<Customer | null>(null);

  useEffect(() => {
    getOrderById(orderId).then((data) => {
      setOrder(data);
      if (data) {
        getCustomerById(data.customerId).then(setCustomer);
      }
    });
  }, [orderId]);

  const serviceSummary = useMemo(() => {
    if (!order) return "-";
    if (order.serviceType === "KILOAN") {
      return `${order.weightKg ?? 0} Kg x ${formatCurrency(order.pricePerKg ?? 0)}`;
    }
    if (order.items.length === 0) return "Item satuan";
    return `${order.items.length} item satuan`;
  }, [order]);

  const canPrint = order?.paymentStatus === "PAID";

  if (!order) {
    return <div className="p-10 text-center text-sm text-muted-foreground">Memuat label...</div>;
  }

  if (!canPrint) {
    return (
      <div className="page-shell flex min-h-screen items-center justify-center px-4 py-8">
        <div className="w-full max-w-md rounded-[10px] border border-amber-200 bg-white p-6 text-center">
          <h1 className="text-lg font-semibold text-slate-900">Label Belum Bisa Dicetak</h1>
          <p className="mt-2 text-sm text-slate-600">
            Selesaikan pembayaran order terlebih dahulu agar label bisa di-print.
          </p>
          <div className="mt-5 flex justify-center">
            <Button asChild>
              <Link href={`/orders/${order.id}?step=payment`}>Lanjut ke Pembayaran</Link>
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="page-shell min-h-screen px-4 py-6 md:px-8 md:py-10">
      <div className="print-sheet mx-auto max-w-[420px] rounded-[10px] border border-slate-200 bg-white p-6 text-slate-900 shadow-[0_20px_40px_rgba(15,23,42,0.12)]">
        <div className="flex items-start justify-between gap-4 border-b border-slate-200 pb-4">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-slate-500">Laundry LMS</p>
            <h1 className="mt-1 text-lg font-bold">Order Label</h1>
            <p className="mt-1 text-xs text-slate-500">Tempel di paket untuk tracking internal.</p>
          </div>
          <QRCode value={order.code} size={84} />
        </div>

        <div className="mt-4 space-y-2 text-sm">
          <div className="flex items-center justify-between">
            <span className="text-slate-500">Kode Order</span>
            <span className="font-semibold">{order.code}</span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-slate-500">Invoice</span>
            <span className="font-semibold">INV-{order.code}</span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-slate-500">Tanggal Masuk</span>
            <span>{formatDate(order.createdAt)}</span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-slate-500">Status</span>
            <span>{getOrderStatusLabel(order.status)}</span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-slate-500">Layanan</span>
            <span>{serviceSummary}</span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-slate-500">Customer</span>
            <span className="max-w-[62%] truncate text-right">{customer?.name ?? "-"}</span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-slate-500">Total</span>
            <span className="font-semibold">{formatCurrency(order.total)}</span>
          </div>
        </div>

        <div className="mt-4 rounded-[10px] border border-dashed border-slate-300 px-3 py-2 text-xs text-slate-600">
          Pastikan barcode/QR tidak terpotong agar proses scan tetap akurat.
        </div>

        <div className="print-hidden mt-5 flex items-center justify-center gap-2">
          <Button variant="outline" asChild>
            <Link href={`/orders/${order.id}`}>Kembali</Link>
          </Button>
          <Button onClick={() => window.print()}>Print Label</Button>
        </div>
      </div>
    </div>
  );
}
