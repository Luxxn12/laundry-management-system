"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { getOrderById, getLatestPaymentByOrderId } from "@/services/orders.service";
import { getCustomerById } from "@/services/customers.service";
import { Button } from "@/components/ui/button";
import type { Customer, Order, Payment } from "@/types";
import { formatCurrency, formatDate } from "@/lib/utils";
import { getOrderStatusLabel } from "@/lib/order-status";

type InvoiceLine = {
  label: string;
  qty: number;
  unitPrice: number;
  subtotal: number;
};

export default function OrderInvoicePrintPage() {
  const params = useParams();
  const orderId = params?.id as string;
  const [order, setOrder] = useState<Order | null>(null);
  const [customer, setCustomer] = useState<Customer | null>(null);
  const [payment, setPayment] = useState<Payment | null>(null);

  useEffect(() => {
    getOrderById(orderId).then((data) => {
      setOrder(data);
      if (data) {
        getCustomerById(data.customerId).then(setCustomer);
      }
    });
    getLatestPaymentByOrderId(orderId).then(setPayment);
  }, [orderId]);

  const lines = useMemo<InvoiceLine[]>(() => {
    if (!order) return [];

    if (order.serviceType === "KILOAN") {
      const qty = order.weightKg ?? 0;
      const unitPrice = order.pricePerKg ?? 0;
      return [
        {
          label: "Laundry Kiloan",
          qty,
          unitPrice,
          subtotal: qty * unitPrice
        }
      ];
    }

    return order.items.map((item) => ({
      label: item.name,
      qty: item.qty,
      unitPrice: item.price,
      subtotal: item.qty * item.price
    }));
  }, [order]);

  const addOnLines = useMemo<InvoiceLine[]>(() => {
    if (!order?.addOns.includes("EXPRESS")) {
      return [];
    }
    return [
      {
        label: "Add-On Express",
        qty: 1,
        unitPrice: 15000,
        subtotal: 15000
      }
    ];
  }, [order]);

  const canPrint = order?.paymentStatus === "PAID";

  if (!order) {
    return <div className="p-10 text-center text-sm text-muted-foreground">Memuat invoice...</div>;
  }

  if (!canPrint) {
    return (
      <div className="page-shell flex min-h-screen items-center justify-center px-4 py-8">
        <div className="w-full max-w-md rounded-[10px] border border-amber-200 bg-white p-6 text-center">
          <h1 className="text-lg font-semibold text-slate-900">Invoice Belum Bisa Dicetak</h1>
          <p className="mt-2 text-sm text-slate-600">
            Selesaikan pembayaran order terlebih dahulu agar invoice bisa di-print.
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

  const subtotal = order.total + order.discount;
  const paidAmount = payment?.amount ?? order.total;
  const receivedAmount = payment?.receivedAmount ?? order.total;
  const changeAmount = payment?.changeAmount ?? 0;

  return (
    <div className="page-shell min-h-screen px-4 py-6 md:px-8 md:py-10">
      <div className="print-sheet mx-auto max-w-4xl rounded-[10px] border border-slate-200 bg-white p-7 text-slate-900 shadow-[0_24px_44px_rgba(15,23,42,0.12)] md:p-9">
        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-200 pb-5">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-slate-500">Laundry LMS</p>
            <h1 className="mt-1 text-2xl font-bold">INVOICE</h1>
            <p className="mt-1 text-sm text-slate-500">Dokumen tagihan layanan laundry.</p>
          </div>
          <div className="min-w-[180px] space-y-1 text-sm">
            <div className="flex justify-between gap-4">
              <span className="text-slate-500">Invoice No</span>
              <span className="font-semibold">INV-{order.code}</span>
            </div>
            <div className="flex justify-between gap-4">
              <span className="text-slate-500">Order No</span>
              <span>{order.code}</span>
            </div>
            <div className="flex justify-between gap-4">
              <span className="text-slate-500">Tanggal</span>
              <span>{formatDate(order.createdAt)}</span>
            </div>
            <div className="flex justify-between gap-4">
              <span className="text-slate-500">Jatuh Tempo</span>
              <span>{formatDate(order.dueAt)}</span>
            </div>
          </div>
        </div>

        <div className="mt-5 grid gap-4 md:grid-cols-2">
          <div className="rounded-[10px] border border-slate-200 p-4">
            <p className="text-xs font-semibold uppercase tracking-[0.08em] text-slate-500">Ditagihkan Kepada</p>
            <p className="mt-2 text-base font-semibold">{customer?.name ?? "-"}</p>
            <p className="text-sm text-slate-600">{customer?.phone ?? "-"}</p>
            <p className="mt-1 text-sm text-slate-600">{customer?.address ?? "-"}</p>
          </div>
          <div className="rounded-[10px] border border-slate-200 p-4">
            <p className="text-xs font-semibold uppercase tracking-[0.08em] text-slate-500">Detail Layanan</p>
            <p className="mt-2 text-sm">Jenis: <span className="font-semibold">{order.serviceType}</span></p>
            <p className="text-sm">Status: <span className="font-semibold">{getOrderStatusLabel(order.status)}</span></p>
            <p className="text-sm">Pembayaran: <span className="font-semibold">{order.paymentStatus}</span></p>
            <p className="text-sm">Add-On: <span className="font-semibold">{order.addOns.join(", ") || "-"}</span></p>
          </div>
        </div>

        <div className="mt-5 overflow-hidden rounded-[10px] border border-slate-200">
          <table className="w-full text-sm">
            <thead className="bg-slate-100 text-slate-600">
              <tr>
                <th className="px-4 py-3 text-left font-semibold">Item</th>
                <th className="px-4 py-3 text-right font-semibold">Qty</th>
                <th className="px-4 py-3 text-right font-semibold">Harga</th>
                <th className="px-4 py-3 text-right font-semibold">Subtotal</th>
              </tr>
            </thead>
            <tbody>
              {lines.map((line, index) => (
                <tr key={`${line.label}-${index}`} className="border-t border-slate-200">
                  <td className="px-4 py-3">{line.label}</td>
                  <td className="px-4 py-3 text-right">{line.qty}</td>
                  <td className="px-4 py-3 text-right">{formatCurrency(line.unitPrice)}</td>
                  <td className="px-4 py-3 text-right font-semibold">{formatCurrency(line.subtotal)}</td>
                </tr>
              ))}
              {addOnLines.map((line, index) => (
                <tr key={`${line.label}-${index}`} className="border-t border-slate-200">
                  <td className="px-4 py-3">{line.label}</td>
                  <td className="px-4 py-3 text-right">{line.qty}</td>
                  <td className="px-4 py-3 text-right">{formatCurrency(line.unitPrice)}</td>
                  <td className="px-4 py-3 text-right font-semibold">{formatCurrency(line.subtotal)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="mt-5 flex justify-end">
          <div className="w-full max-w-sm space-y-2 rounded-[10px] border border-slate-200 p-4 text-sm">
            <div className="flex items-center justify-between">
              <span className="text-slate-600">Subtotal</span>
              <span>{formatCurrency(subtotal)}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-slate-600">Diskon</span>
              <span>{formatCurrency(order.discount)}</span>
            </div>
            <div className="flex items-center justify-between border-t border-slate-200 pt-2 text-base font-semibold">
              <span>Total Tagihan</span>
              <span>{formatCurrency(order.total)}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-slate-600">Dibayar</span>
              <span>{formatCurrency(paidAmount)}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-slate-600">Nominal Diterima</span>
              <span>{formatCurrency(receivedAmount)}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-slate-600">Kembalian</span>
              <span>{formatCurrency(changeAmount)}</span>
            </div>
          </div>
        </div>

        <p className="mt-5 text-xs text-slate-500">
          Dokumen ini dicetak dari sistem Laundry LMS dan berlaku sebagai invoice internal.
        </p>

        <div className="print-hidden mt-6 flex flex-wrap justify-center gap-2">
          <Button variant="outline" asChild>
            <Link href={`/orders/${order.id}`}>Kembali</Link>
          </Button>
          <Button onClick={() => window.print()}>Print Invoice</Button>
        </div>
      </div>
    </div>
  );
}
