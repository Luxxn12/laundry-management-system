"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useParams, useSearchParams } from "next/navigation";
import QRCode from "react-qr-code";
import { Controller, useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { paymentSchema } from "@/types";
import type { z } from "zod";
import type { Customer, Order, OrderStatus, Payment, User } from "@/types";
import { getOrderById, getLatestPaymentByOrderId, updateStatus, assignStaff, addPayment } from "@/services/orders.service";
import { getCustomerById } from "@/services/customers.service";
import { listUsers } from "@/services/users.service";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { RupiahInput } from "@/components/ui/rupiah-input";
import { StatusPill } from "@/components/shared/status-pill";
import { MoneyText } from "@/components/shared/money-text";
import { formatCurrency } from "@/lib/utils";
import { getOrderStatusLabel } from "@/lib/order-status";
import { toast } from "sonner";

const statusSteps: OrderStatus[] = [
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

const paymentFormSchema = paymentSchema;

type PaymentForm = z.infer<typeof paymentFormSchema>;

export default function OrderDetailPage() {
  const params = useParams();
  const searchParams = useSearchParams();
  const orderId = params?.id as string;
  const [order, setOrder] = useState<Order | null>(null);
  const [customer, setCustomer] = useState<Customer | null>(null);
  const [latestPayment, setLatestPayment] = useState<Payment | null>(null);
  const [users, setUsers] = useState<User[]>([]);
  const [openStatus, setOpenStatus] = useState(false);
  const [openAssign, setOpenAssign] = useState(false);
  const [statusValue, setStatusValue] = useState<OrderStatus>("RECEIVED");
  const [assignValue, setAssignValue] = useState<string>("");
  const [paymentLoading, setPaymentLoading] = useState(false);
  const [statusLoading, setStatusLoading] = useState(false);
  const [assignLoading, setAssignLoading] = useState(false);
  const paymentCardRef = useRef<HTMLDivElement>(null);

  const paymentForm = useForm<PaymentForm>({
    resolver: zodResolver(paymentFormSchema),
    defaultValues: { amount: 0, method: "CASH" }
  });
  const paymentAmount = useWatch({ control: paymentForm.control, name: "amount" });
  const paymentMethod = useWatch({ control: paymentForm.control, name: "method" });
  const paymentStep = searchParams.get("step") === "payment";
  const isPaid = order?.paymentStatus === "PAID";
  const totalDue = order?.total ?? 0;
  const enteredAmount = Number.isFinite(paymentAmount) ? paymentAmount : 0;
  const paymentDifference = enteredAmount - totalDue;
  const isUnderPayment = enteredAmount > 0 && paymentDifference < 0;
  const isOverPayment = enteredAmount > 0 && paymentDifference > 0;
  const changeAmount = isOverPayment ? paymentDifference : 0;
  const canSubmitPayment = !isPaid && Number.isFinite(paymentAmount) && enteredAmount > 0 && !!paymentMethod && !isUnderPayment;
  const canUpdateStatus = isPaid && statusValue !== order?.status && !statusLoading;
  const canAssignStaff = !!assignValue && assignValue !== (order?.assignedStaffId ?? "") && !assignLoading;

  useEffect(() => {
    getOrderById(orderId).then((data) => {
      if (data) {
        setOrder(data);
        setStatusValue(data.status);
        setAssignValue(data.assignedStaffId ?? "");
        getCustomerById(data.customerId).then(setCustomer);
      }
    });
    getLatestPaymentByOrderId(orderId).then(setLatestPayment);
    listUsers().then(setUsers);
  }, [orderId]);

  useEffect(() => {
    if (!paymentStep || !order || isPaid) return;
    const timer = window.setTimeout(() => {
      paymentCardRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    }, 180);
    return () => window.clearTimeout(timer);
  }, [paymentStep, order, isPaid]);

  if (!order) {
    return <div className="premium-panel rounded-[10px] p-10 text-center text-sm text-muted-foreground">Memuat order...</div>;
  }

  const currentStatusIndex = statusSteps.indexOf(order.status);
  const isReceivedAwaitingPayment = order.status === "RECEIVED" && order.paymentStatus !== "PAID";
  const receivedAmount = latestPayment?.receivedAmount ?? 0;
  const recordedChangeAmount = latestPayment?.changeAmount ?? 0;

  return (
    <div className="space-y-6 animate-enter">
      <div className="page-header flex flex-wrap items-center justify-between gap-2">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900 md:text-3xl">{order.code}</h1>
          <p className="text-sm text-muted-foreground">Detail order dan proses laundry.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button
            variant="outline"
            disabled={!isPaid}
            title={!isPaid ? "Status hanya bisa diubah setelah pembayaran lunas" : undefined}
            onClick={() => setOpenStatus(true)}
          >
            Update Status
          </Button>
          <Button variant="outline" onClick={() => setOpenAssign(true)}>Assign Staff</Button>
          {isPaid ? (
            <Link href={`/orders/${order.id}/print`}>
              <Button>Print Label</Button>
            </Link>
          ) : (
            <Button disabled title="Selesaikan pembayaran terlebih dahulu">
              Print Label
            </Button>
          )}
        </div>
      </div>
      {!isPaid ? (
        <div className="rounded-[10px] border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
          Lanjutkan pembayaran terlebih dahulu. Print label dan invoice aktif setelah pembayaran selesai.
        </div>
      ) : null}

      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle className="text-sm">Ringkasan</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <StatusPill status={order.status} />
              <span className="text-sm text-muted-foreground">Dibuat: {new Date(order.createdAt).toLocaleString("id-ID")}</span>
            </div>
            <div className="grid gap-4 md:grid-cols-2">
              <div className="rounded-[10px] border border-white/80 bg-white/70 p-3">
                <p className="text-xs text-muted-foreground">Customer</p>
                <p className="font-semibold">{customer?.name ?? "-"}</p>
                <p className="text-sm text-muted-foreground">{customer?.phone ?? ""}</p>
                <p className="text-sm text-muted-foreground">{customer?.address ?? ""}</p>
              </div>
              <div className="rounded-[10px] border border-white/80 bg-white/70 p-3">
                <p className="text-xs text-muted-foreground">Service</p>
                <p className="font-semibold">{order.serviceType}</p>
                <p className="text-sm text-muted-foreground">Add-ons: {order.addOns.join(", ") || "-"}</p>
                <p className="text-sm text-muted-foreground">Pembayaran: {order.paymentStatus}</p>
              </div>
            </div>
            <div className="rounded-[10px] border border-white/80 bg-white/70 p-3">
              <p className="text-xs text-muted-foreground">Item / Berat</p>
              {order.serviceType === "KILOAN" ? (
                <p className="font-semibold">{order.weightKg} Kg x {order.pricePerKg}</p>
              ) : (
                <div className="space-y-1 text-sm">
                  {order.items.map((item) => (
                    <div key={item.id} className="flex justify-between">
                      <span>{item.name} ({item.qty})</span>
                      <span>{item.price}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
            <div className="flex items-center justify-between rounded-[10px] border border-white/80 bg-white/70 p-3">
              <span className="text-sm text-muted-foreground">Total</span>
              <MoneyText value={order.total} />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-sm">QR / Barcode Label</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col items-center gap-4">
            <QRCode value={order.code} size={140} />
            {isPaid ? (
              <Button variant="outline" asChild>
                <Link href={`/orders/${order.id}/print`}>Print Label</Link>
              </Button>
            ) : (
              <Button variant="outline" disabled>
                Print Label
              </Button>
            )}
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-sm">Invoice</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3 text-sm">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <div className="text-xs text-muted-foreground">Invoice No</div>
              <div className="font-semibold">INV-{order.code}</div>
            </div>
            <div>
              <div className="text-xs text-muted-foreground">Due Date</div>
              <div className="font-semibold">{new Date(order.dueAt).toLocaleDateString("id-ID")}</div>
            </div>
          </div>
          <div className="rounded-[10px] border border-white/80 bg-white/70 p-3">
            <div className="flex justify-between">
              <span>Subtotal</span>
              <MoneyText value={order.total + order.discount} />
            </div>
            <div className="flex justify-between">
              <span>Diskon</span>
              <MoneyText value={order.discount} />
            </div>
            <div className="mt-2 flex justify-between font-semibold">
              <span>Total</span>
              <MoneyText value={order.total} />
            </div>
            {latestPayment ? (
              <>
                <div className="mt-2 flex justify-between">
                  <span>Nominal Diterima</span>
                  <span className="font-semibold">{formatCurrency(receivedAmount)}</span>
                </div>
                <div className="flex justify-between">
                  <span>Kembalian</span>
                  <span className="font-semibold">{formatCurrency(recordedChangeAmount)}</span>
                </div>
              </>
            ) : null}
          </div>
          <div className="flex flex-wrap gap-2">
            {isPaid ? (
              <Button variant="outline" asChild>
                <Link href={`/orders/${order.id}/invoice`}>
                  Generate Invoice (Print)
                </Link>
              </Button>
            ) : (
              <Button variant="outline" disabled title="Selesaikan pembayaran terlebih dahulu">
                Generate Invoice (Print)
              </Button>
            )}
          </div>
        </CardContent>
      </Card>

      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle className="text-sm">Timeline Status</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {statusSteps.map((step, index) => {
                const isCurrentStep = index === currentStatusIndex;
                const isCompleted =
                  index < currentStatusIndex ||
                  (isCurrentStep && !(isReceivedAwaitingPayment && step === "RECEIVED"));
                const statusText =
                  isCurrentStep && isReceivedAwaitingPayment && step === "RECEIVED"
                    ? "Menunggu Pembayaran"
                    : isCompleted
                      ? "Selesai"
                      : "Menunggu";

                return (
                  <div key={step} className="flex items-center gap-3">
                    <div className={`h-3 w-3 rounded-full ${isCompleted ? "bg-blue-600 shadow-[0_0_0_4px_rgba(37,99,235,0.16)]" : "bg-muted"}`} />
                    <div>
                      <div className="text-sm font-medium">{getOrderStatusLabel(step)}</div>
                      <div className="text-xs text-muted-foreground">{statusText}</div>
                    </div>
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>

        <Card
          ref={paymentCardRef}
          className={paymentStep && !isPaid ? "ring-2 ring-blue-500/60 shadow-[0_0_0_4px_rgba(59,130,246,0.14)]" : undefined}
        >
          <CardHeader>
            <CardTitle className="text-sm">Pembayaran</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="rounded-[10px] border border-white/80 bg-white/70 p-3 text-sm">
              <div className="flex justify-between">
                <span>Total</span>
                <MoneyText value={order.total} />
              </div>
              {latestPayment ? (
                <>
                  <div className="flex justify-between">
                    <span>Diterima</span>
                    <span>{formatCurrency(receivedAmount)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Kembalian</span>
                    <span>{formatCurrency(recordedChangeAmount)}</span>
                  </div>
                </>
              ) : null}
              <div className="flex justify-between">
                <span>Status</span>
                <span className="font-semibold">{order.paymentStatus}</span>
              </div>
            </div>
            <form
              className="space-y-2"
              onSubmit={paymentForm.handleSubmit(async (values) => {
                if (isPaid) {
                  toast.message("Pembayaran sudah lunas.");
                  return;
                }
                if (values.amount < totalDue) {
                  toast.error("Nominal pembayaran masih kurang dari total tagihan.");
                  return;
                }
                setPaymentLoading(true);
                try {
                  const payment = await addPayment(order.id, values);
                  if (!payment) {
                    toast.error("Gagal mencatat pembayaran");
                    return;
                  }
                  setLatestPayment(payment);
                  if (payment.changeAmount > 0) {
                    toast.success(`Pembayaran dicatat. Kembalian ${formatCurrency(payment.changeAmount)}.`);
                  } else {
                    toast.success("Pembayaran dicatat");
                  }
                  const updated = await getOrderById(order.id);
                  setOrder(updated);
                } catch {
                  toast.error("Gagal mencatat pembayaran");
                } finally {
                  setPaymentLoading(false);
                }
              })}
            >
              <Label htmlFor="payment-amount" required>Nominal</Label>
              <Controller
                control={paymentForm.control}
                name="amount"
                render={({ field }) => (
                  <RupiahInput
                    id="payment-amount"
                    required
                    disabled={isPaid}
                    placeholder="Rp 0"
                    aria-invalid={!!paymentForm.formState.errors.amount || isUnderPayment}
                    value={field.value}
                    onValueChange={field.onChange}
                    onBlur={field.onBlur}
                    ref={field.ref}
                  />
                )}
              />
              {paymentForm.formState.errors.amount ? (
                <p className="text-xs text-destructive">{paymentForm.formState.errors.amount.message}</p>
              ) : isUnderPayment ? (
                <p className="text-xs text-destructive">
                  Nominal kurang {formatCurrency(Math.abs(paymentDifference))} dari total tagihan.
                </p>
              ) : isOverPayment ? (
                <p className="text-xs text-amber-700">
                  Nominal lebih {formatCurrency(paymentDifference)} dari total tagihan.
                </p>
              ) : null}
              {isOverPayment ? (
                <p className="text-xs text-emerald-700">
                  Kembalian pelanggan: {formatCurrency(changeAmount)}.
                </p>
              ) : null}
              <Label htmlFor="payment-method" required>Metode Pembayaran</Label>
              <Select
                value={paymentMethod}
                disabled={isPaid}
                onValueChange={(value) => paymentForm.setValue("method", value as "CASH" | "TRANSFER" | "EWALLET")}
              >
                <SelectTrigger
                  id="payment-method"
                  disabled={isPaid}
                  aria-invalid={!!paymentForm.formState.errors.method}
                >
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="CASH">Cash</SelectItem>
                  <SelectItem value="TRANSFER">Transfer</SelectItem>
                  <SelectItem value="EWALLET">E-Wallet</SelectItem>
                </SelectContent>
              </Select>
              {paymentForm.formState.errors.method ? (
                <p className="text-xs text-destructive">{paymentForm.formState.errors.method.message}</p>
              ) : null}
              {isPaid ? (
                <p className="text-xs text-emerald-700">Pembayaran sudah lunas. Form pembayaran dinonaktifkan.</p>
              ) : null}
              <Button type="submit" className="w-full" disabled={!canSubmitPayment || paymentLoading}>
                {paymentLoading ? "Menyimpan..." : "Catat Pembayaran"}
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-sm">Audit Trail</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2 text-sm text-muted-foreground">
          <div>Operator melakukan pengecekan awal • 2 jam lalu</div>
          <div>Supervisor update status ke {getOrderStatusLabel(order.status)} • 1 jam lalu</div>
          <div>System generate invoice • 45 menit lalu</div>
        </CardContent>
      </Card>

      <Dialog open={openStatus} onOpenChange={setOpenStatus}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Update Status</DialogTitle>
          </DialogHeader>
          <Select value={statusValue} disabled={!isPaid} onValueChange={(value) => setStatusValue(value as OrderStatus)}>
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {statusSteps.map((status) => (
                <SelectItem key={status} value={status}>
                  {getOrderStatusLabel(status)}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <DialogFooter>
            <Button variant="outline" onClick={() => setOpenStatus(false)}>Batal</Button>
            <Button
              disabled={!canUpdateStatus}
              onClick={async () => {
                if (!canUpdateStatus) return;
                setStatusLoading(true);
                try {
                  const updatedStatus = await updateStatus(order.id, statusValue);
                  if (!updatedStatus) {
                    toast.error("Status belum bisa diubah sebelum pembayaran lunas");
                    return;
                  }
                  const updated = await getOrderById(order.id);
                  setOrder(updated);
                  toast.success("Status diperbarui");
                  setOpenStatus(false);
                } catch {
                  toast.error("Gagal memperbarui status");
                } finally {
                  setStatusLoading(false);
                }
              }}
            >
              {statusLoading ? "Menyimpan..." : "Simpan"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={openAssign} onOpenChange={setOpenAssign}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Assign Staff</DialogTitle>
          </DialogHeader>
          <Select value={assignValue} onValueChange={setAssignValue}>
            <SelectTrigger>
              <SelectValue placeholder="Pilih staff" />
            </SelectTrigger>
            <SelectContent>
              {users.map((user) => (
                <SelectItem key={user.id} value={user.id}>
                  {user.name} • {user.role}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <DialogFooter>
            <Button variant="outline" onClick={() => setOpenAssign(false)}>Batal</Button>
            <Button
              disabled={!canAssignStaff}
              onClick={async () => {
                if (!canAssignStaff) return;
                setAssignLoading(true);
                try {
                  await assignStaff(order.id, assignValue);
                  const updated = await getOrderById(order.id);
                  setOrder(updated);
                  toast.success("Staff ditugaskan");
                  setOpenAssign(false);
                } catch {
                  toast.error("Gagal assign staff");
                } finally {
                  setAssignLoading(false);
                }
              }}
            >
              {assignLoading ? "Menyimpan..." : "Simpan"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
