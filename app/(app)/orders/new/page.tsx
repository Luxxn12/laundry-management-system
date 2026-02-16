"use client";

import { useEffect, useMemo, useState } from "react";
import { useForm, useFieldArray, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { orderCreateSchema } from "@/types";
import type { z } from "zod";
import { createOrder } from "@/services/orders.service";
import { getAppSettings } from "@/services/settings.service";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { RupiahInput } from "@/components/ui/rupiah-input";
import { MoneyText } from "@/components/shared/money-text";
import { toast } from "sonner";

const schema = orderCreateSchema;

type FormValues = z.infer<typeof schema>;

const addOnOptions = [
  { id: "IRONING", label: "Setrika" },
  { id: "FRAGRANCE", label: "Pewangi" },
  { id: "FOLDING", label: "Lipat" },
  { id: "EXPRESS", label: "Express" },
  { id: "PICKUP_DELIVERY", label: "Antar-Jemput" }
] as const;

function toSafeNumber(value: number | undefined): number {
  if (typeof value !== "number" || Number.isNaN(value) || !Number.isFinite(value)) {
    return 0;
  }
  return value;
}

export default function NewOrderPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  const form = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      customer: { name: "", phone: "", address: "" },
      serviceType: "KILOAN",
      express: false,
      pickupRequired: false,
      addOns: [],
      items: [],
      weightKg: 3,
      pricePerKg: 12000,
      discount: 0,
      notes: ""
    }
  });

  useEffect(() => {
    let isMounted = true;
    getAppSettings()
      .then((appSettings) => {
        if (!isMounted) return;

        if (!form.getFieldState("serviceType").isDirty) {
          form.setValue("serviceType", appSettings.operations.defaultServiceType);
        }

        if (!form.getFieldState("pricePerKg").isDirty) {
          form.setValue("pricePerKg", appSettings.operations.defaultPricePerKg);
        }

        if (!form.getFieldState("discount").isDirty) {
          form.setValue("discount", appSettings.operations.defaultDiscount);
        }

        if (!form.getFieldState("pickupRequired").isDirty) {
          form.setValue("pickupRequired", appSettings.operations.autoAddPickupDelivery);
        }

        if (!form.getFieldState("addOns").isDirty) {
          const defaultAddOns: FormValues["addOns"] = appSettings.operations.autoAddPickupDelivery
            ? ["PICKUP_DELIVERY"]
            : [];
          form.setValue("addOns", defaultAddOns);
          form.setValue("express", false);
        }
      })
      .catch(() => {
        // Keep hardcoded defaults when settings cannot be loaded.
      });

    return () => {
      isMounted = false;
    };
  }, [form]);

  const serviceType = form.watch("serviceType");
  const customer = form.watch("customer");
  const items = form.watch("items");
  const weightKg = form.watch("weightKg");
  const pricePerKg = form.watch("pricePerKg");
  const discount = form.watch("discount");
  const addOns = form.watch("addOns");
  const normalizedDiscount = Number.isFinite(discount) ? discount : 0;

  const { fields, append, remove } = useFieldArray({
    control: form.control,
    name: "items"
  });

  const subTotalBeforeDiscount = useMemo(() => {
    const itemsTotal = (items ?? []).reduce((sum, item) => sum + toSafeNumber(item?.qty) * toSafeNumber(item?.price), 0);
    const kiloTotal = serviceType === "KILOAN" ? toSafeNumber(weightKg) * toSafeNumber(pricePerKg) : 0;
    const addOnCharge = addOns.includes("EXPRESS") ? 15000 : 0;
    return toSafeNumber(itemsTotal + kiloTotal + addOnCharge);
  }, [items, weightKg, pricePerKg, serviceType, addOns]);

  const isDiscountTooHigh = normalizedDiscount > subTotalBeforeDiscount;
  const effectiveDiscount = isDiscountTooHigh ? 0 : normalizedDiscount;

  const total = useMemo(() => {
    const computedTotal = subTotalBeforeDiscount - effectiveDiscount;
    return Number.isFinite(computedTotal) ? Math.max(computedTotal, 0) : 0;
  }, [subTotalBeforeDiscount, effectiveDiscount]);

  const summarySubtotal = Number.isFinite(subTotalBeforeDiscount) ? subTotalBeforeDiscount : 0;
  const summaryDiscount = Number.isFinite(effectiveDiscount) ? effectiveDiscount : 0;
  const summaryTotal = Number.isFinite(total) ? total : 0;

  const canSubmitOrder = useMemo(() => {
    const hasCustomer =
      customer.name.trim().length > 0 &&
      customer.phone.trim().length > 0 &&
      customer.address.trim().length > 0;

    const validDiscount = Number.isFinite(discount) && discount >= 0;

    if (!hasCustomer || !validDiscount || isDiscountTooHigh) {
      return false;
    }

    if (serviceType === "KILOAN") {
      return Number.isFinite(weightKg) && (weightKg ?? 0) > 0 && Number.isFinite(pricePerKg) && (pricePerKg ?? 0) > 0;
    }

    const orderItems = items ?? [];
    if (orderItems.length === 0) {
      return false;
    }

    return orderItems.every((item) => {
      if (!item) return false;
      const validName = item.name.trim().length > 0;
      const validQty = Number.isFinite(item.qty) && item.qty > 0;
      const validPrice = Number.isFinite(item.price) && item.price >= 0;
      return validName && validQty && validPrice;
    });
  }, [customer, discount, isDiscountTooHigh, serviceType, weightKg, pricePerKg, items]);

  async function onSubmit(values: FormValues) {
    setLoading(true);
    try {
      const order = await createOrder(values);
      toast.success("Order dibuat. Lanjutkan ke pembayaran.");
      router.push(`/orders/${order.id}?step=payment`);
    } catch {
      toast.error("Gagal membuat order");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="space-y-6 animate-enter">
      <div className="page-header">
        <h1 className="text-2xl font-semibold tracking-tight text-slate-900 md:text-3xl">Order Baru</h1>
        <p className="text-sm text-muted-foreground">Buat order laundry dengan estimasi otomatis.</p>
      </div>

      <form onSubmit={form.handleSubmit(onSubmit)} className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <Card>
            <CardHeader>
              <CardTitle className="text-sm">Data Pelanggan</CardTitle>
            </CardHeader>
            <CardContent className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="customer-name" required>Nama</Label>
                <Input
                  id="customer-name"
                  required
                  aria-invalid={!!form.formState.errors.customer?.name}
                  {...form.register("customer.name")}
                />
                {form.formState.errors.customer?.name ? (
                  <p className="text-xs text-destructive">{form.formState.errors.customer.name.message}</p>
                ) : null}
              </div>
              <div className="space-y-2">
                <Label htmlFor="customer-phone" required>No. Telp</Label>
                <Input
                  id="customer-phone"
                  required
                  aria-invalid={!!form.formState.errors.customer?.phone}
                  {...form.register("customer.phone")}
                />
                {form.formState.errors.customer?.phone ? (
                  <p className="text-xs text-destructive">{form.formState.errors.customer.phone.message}</p>
                ) : null}
              </div>
              <div className="space-y-2 md:col-span-2">
                <Label htmlFor="customer-address" required>Alamat</Label>
                <Input
                  id="customer-address"
                  required
                  aria-invalid={!!form.formState.errors.customer?.address}
                  {...form.register("customer.address")}
                />
                {form.formState.errors.customer?.address ? (
                  <p className="text-xs text-destructive">{form.formState.errors.customer.address.message}</p>
                ) : null}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-sm">Layanan</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid gap-4 md:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="service-type" required>Service Type</Label>
                  <Select value={serviceType} onValueChange={(value) => form.setValue("serviceType", value as "KILOAN" | "SATUAN")}>
                    <SelectTrigger id="service-type">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="KILOAN">Kiloan</SelectItem>
                      <SelectItem value="SATUAN">Satuan</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="discount" required>Diskon (voucher)</Label>
                  <Controller
                    control={form.control}
                    name="discount"
                    render={({ field }) => (
                      <RupiahInput
                        id="discount"
                        required
                        placeholder="Rp 0"
                        aria-invalid={!!form.formState.errors.discount || isDiscountTooHigh}
                        value={field.value}
                        onValueChange={field.onChange}
                        onBlur={field.onBlur}
                        ref={field.ref}
                      />
                    )}
                  />
                  {form.formState.errors.discount ? (
                    <p className="text-xs text-destructive">{form.formState.errors.discount.message}</p>
                  ) : isDiscountTooHigh ? (
                    <p className="text-xs text-red-600">Diskon tidak boleh melebihi subtotal.</p>
                  ) : null}
                </div>
              </div>
              <div className="grid gap-3 md:grid-cols-2">
                {addOnOptions.map((addon) => (
                  <label key={addon.id} className="flex items-center gap-2 rounded-[10px] border border-white/80 bg-white/70 p-2.5 text-sm shadow-[0_6px_14px_rgba(15,23,42,0.05)]">
                    <input
                      type="checkbox"
                      className="accent-primary"
                      checked={addOns.includes(addon.id)}
                      onChange={(event) => {
                        const current = new Set(addOns);
                        if (event.target.checked) {
                          current.add(addon.id);
                        } else {
                          current.delete(addon.id);
                        }
                        form.setValue("addOns", Array.from(current));
                        form.setValue("express", Array.from(current).includes("EXPRESS"));
                        form.setValue("pickupRequired", Array.from(current).includes("PICKUP_DELIVERY"));
                      }}
                    />
                    {addon.label}
                  </label>
                ))}
              </div>

              {serviceType === "KILOAN" ? (
                <div className="grid gap-4 md:grid-cols-2">
                  <div className="space-y-2">
                    <Label htmlFor="weight-kg" required>Berat (Kg)</Label>
                    <Input
                      id="weight-kg"
                      type="number"
                      step="0.1"
                      required
                      aria-invalid={!!form.formState.errors.weightKg}
                      {...form.register("weightKg", { valueAsNumber: true })}
                    />
                    {form.formState.errors.weightKg ? (
                      <p className="text-xs text-destructive">{form.formState.errors.weightKg.message}</p>
                    ) : null}
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="price-per-kg" required>Harga per Kg</Label>
                    <Controller
                      control={form.control}
                      name="pricePerKg"
                      render={({ field }) => (
                        <RupiahInput
                          id="price-per-kg"
                          required
                          placeholder="Rp 0"
                          aria-invalid={!!form.formState.errors.pricePerKg}
                          value={field.value}
                          onValueChange={field.onChange}
                          onBlur={field.onBlur}
                          ref={field.ref}
                        />
                      )}
                    />
                    {form.formState.errors.pricePerKg ? (
                      <p className="text-xs text-destructive">{form.formState.errors.pricePerKg.message}</p>
                    ) : null}
                  </div>
                </div>
              ) : (
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <Label required>Item Satuan</Label>
                    <Button type="button" size="sm" variant="outline" onClick={() => append({ name: "", qty: 1, price: 10000 })}>
                      + Tambah Item
                    </Button>
                  </div>
                  <div className="space-y-3">
                    {fields.map((field, index) => (
                      <div key={field.id} className="grid gap-3 rounded-[10px] border border-white/80 bg-white/70 p-3 md:grid-cols-4">
                        <div className="space-y-1">
                          <Label htmlFor={`item-name-${index}`} required className="text-xs">Jenis Item</Label>
                          <Input
                            id={`item-name-${index}`}
                            required
                            placeholder="Jenis item"
                            aria-invalid={!!form.formState.errors.items?.[index]?.name}
                            {...form.register(`items.${index}.name`)}
                          />
                        </div>
                        <div className="space-y-1">
                          <Label htmlFor={`item-qty-${index}`} required className="text-xs">Qty</Label>
                          <Input
                            id={`item-qty-${index}`}
                            type="number"
                            required
                            placeholder="Qty"
                            aria-invalid={!!form.formState.errors.items?.[index]?.qty}
                            {...form.register(`items.${index}.qty`, { valueAsNumber: true })}
                          />
                        </div>
                        <div className="space-y-1">
                          <Label htmlFor={`item-price-${index}`} required className="text-xs">Harga</Label>
                          <Controller
                            control={form.control}
                            name={`items.${index}.price`}
                            render={({ field }) => (
                              <RupiahInput
                                id={`item-price-${index}`}
                                required
                                placeholder="Rp 0"
                                aria-invalid={!!form.formState.errors.items?.[index]?.price}
                                value={field.value}
                                onValueChange={field.onChange}
                                onBlur={field.onBlur}
                                ref={field.ref}
                              />
                            )}
                          />
                        </div>
                        <div className="flex items-end">
                          <Button type="button" variant="ghost" onClick={() => remove(index)}>
                            Hapus
                          </Button>
                        </div>
                        {form.formState.errors.items?.[index]?.name ? (
                          <p className="text-xs text-destructive md:col-span-4">{form.formState.errors.items[index]?.name?.message}</p>
                        ) : null}
                        {form.formState.errors.items?.[index]?.qty ? (
                          <p className="text-xs text-destructive md:col-span-4">{form.formState.errors.items[index]?.qty?.message}</p>
                        ) : null}
                        {form.formState.errors.items?.[index]?.price ? (
                          <p className="text-xs text-destructive md:col-span-4">{form.formState.errors.items[index]?.price?.message}</p>
                        ) : null}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div className="space-y-2">
                <Label htmlFor="notes">Catatan</Label>
                <Input id="notes" {...form.register("notes")} />
              </div>
            </CardContent>
          </Card>
        </div>

        <Card>
          <CardHeader>
            <CardTitle className="text-sm">Ringkasan Invoice</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="flex items-center justify-between text-sm">
              <span>Subtotal</span>
              <MoneyText value={summarySubtotal} />
            </div>
            <div className="flex items-center justify-between text-sm">
              <span>Diskon</span>
              <MoneyText value={summaryDiscount} />
            </div>
            <div className="flex items-center justify-between text-base font-semibold">
              <span>Total Estimasi</span>
              <MoneyText value={summaryTotal} />
            </div>
            <Button type="submit" className="w-full" disabled={loading || !canSubmitOrder}>
              {loading ? "Membuka Pembayaran..." : "Lanjut ke Pembayaran"}
            </Button>
          </CardContent>
        </Card>
      </form>
    </div>
  );
}
