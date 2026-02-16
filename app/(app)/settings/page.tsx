"use client";

import { useEffect, useMemo, useState } from "react";
import { RoleGuard } from "@/components/layout/role-guard";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RupiahInput } from "@/components/ui/rupiah-input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { getAppSettings, resetAppSettings, updateAppSettings } from "@/services/settings.service";
import type { AppSettings } from "@/types";
import { toast } from "sonner";

type SettingSection = "business" | "operations" | "notifications";

const suggestedMenus = [
  {
    title: "Integrasi WhatsApp",
    description: "Template pesan otomatis per status order dan fallback ke notifikasi internal.",
    priority: "Prioritas Tinggi"
  },
  {
    title: "Printer Thermal",
    description: "Pengaturan ukuran kertas, header struk, QR code, dan auto-print setelah bayar.",
    priority: "Prioritas Tinggi"
  },
  {
    title: "Billing & Paket Langganan",
    description: "Atur paket bulanan customer, reminder jatuh tempo, dan histori invoice langganan.",
    priority: "Prioritas Menengah"
  },
  {
    title: "Audit Aktivitas",
    description: "Jejak perubahan harga, status order, dan aksi user untuk kontrol operasional.",
    priority: "Prioritas Menengah"
  }
];

function isEmailValid(email: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
}

export default function SettingsPage() {
  const [settings, setSettings] = useState<AppSettings | null>(null);
  const [loading, setLoading] = useState(true);
  const [savingSection, setSavingSection] = useState<SettingSection | null>(null);
  const [resetting, setResetting] = useState(false);
  const [businessForm, setBusinessForm] = useState<AppSettings["business"]>({
    brandName: "",
    phone: "",
    email: "",
    address: "",
    invoicePrefix: "ORD"
  });
  const [operationsForm, setOperationsForm] = useState<AppSettings["operations"]>({
    defaultServiceType: "KILOAN",
    defaultPricePerKg: 12000,
    defaultDiscount: 0,
    processingSlaDays: 2,
    autoAddPickupDelivery: false
  });
  const [notificationsForm, setNotificationsForm] = useState<AppSettings["notifications"]>({
    sendOrderCreated: true,
    sendOrderReady: true,
    sendPaymentReceived: true,
    lowStockAlert: true,
    dueReminderHours: 6
  });

  const canSaveBusiness = useMemo(
    () =>
      businessForm.brandName.trim().length > 1 &&
      businessForm.phone.trim().length > 7 &&
      businessForm.address.trim().length > 5 &&
      businessForm.invoicePrefix.trim().length > 1 &&
      isEmailValid(businessForm.email) &&
      savingSection !== "business",
    [businessForm, savingSection]
  );

  const canSaveOperations = useMemo(
    () =>
      operationsForm.defaultPricePerKg > 0 &&
      operationsForm.defaultDiscount >= 0 &&
      operationsForm.processingSlaDays >= 1 &&
      operationsForm.processingSlaDays <= 7 &&
      savingSection !== "operations",
    [operationsForm, savingSection]
  );

  const canSaveNotifications = useMemo(
    () =>
      notificationsForm.dueReminderHours >= 1 &&
      notificationsForm.dueReminderHours <= 72 &&
      savingSection !== "notifications",
    [notificationsForm, savingSection]
  );

  useEffect(() => {
    let isMounted = true;
    getAppSettings()
      .then((data) => {
        if (!isMounted) return;
        setSettings(data);
        setBusinessForm(data.business);
        setOperationsForm(data.operations);
        setNotificationsForm(data.notifications);
      })
      .catch(() => {
        toast.error("Gagal memuat settings");
      })
      .finally(() => {
        if (isMounted) {
          setLoading(false);
        }
      });

    return () => {
      isMounted = false;
    };
  }, []);

  async function saveBusinessSettings() {
    if (!canSaveBusiness) return;
    setSavingSection("business");
    try {
      const next = await updateAppSettings({
        business: {
          brandName: businessForm.brandName.trim(),
          phone: businessForm.phone.trim(),
          email: businessForm.email.trim().toLowerCase(),
          address: businessForm.address.trim(),
          invoicePrefix: businessForm.invoicePrefix.trim().toUpperCase()
        }
      });
      setSettings(next);
      setBusinessForm(next.business);
      toast.success("Profil bisnis diperbarui");
    } catch {
      toast.error("Gagal menyimpan profil bisnis");
    } finally {
      setSavingSection(null);
    }
  }

  async function saveOperationalSettings() {
    if (!canSaveOperations) return;
    setSavingSection("operations");
    try {
      const next = await updateAppSettings({
        operations: {
          defaultServiceType: operationsForm.defaultServiceType,
          defaultPricePerKg: operationsForm.defaultPricePerKg,
          defaultDiscount: operationsForm.defaultDiscount,
          processingSlaDays: operationsForm.processingSlaDays,
          autoAddPickupDelivery: operationsForm.autoAddPickupDelivery
        }
      });
      setSettings(next);
      setOperationsForm(next.operations);
      toast.success("Pengaturan operasional diperbarui");
    } catch {
      toast.error("Gagal menyimpan pengaturan operasional");
    } finally {
      setSavingSection(null);
    }
  }

  async function saveNotificationSettings() {
    if (!canSaveNotifications) return;
    setSavingSection("notifications");
    try {
      const next = await updateAppSettings({
        notifications: {
          sendOrderCreated: notificationsForm.sendOrderCreated,
          sendOrderReady: notificationsForm.sendOrderReady,
          sendPaymentReceived: notificationsForm.sendPaymentReceived,
          lowStockAlert: notificationsForm.lowStockAlert,
          dueReminderHours: notificationsForm.dueReminderHours
        }
      });
      setSettings(next);
      setNotificationsForm(next.notifications);
      toast.success("Pengaturan notifikasi diperbarui");
    } catch {
      toast.error("Gagal menyimpan pengaturan notifikasi");
    } finally {
      setSavingSection(null);
    }
  }

  async function handleResetSettings() {
    setResetting(true);
    try {
      const next = await resetAppSettings();
      setSettings(next);
      setBusinessForm(next.business);
      setOperationsForm(next.operations);
      setNotificationsForm(next.notifications);
      toast.success("Settings dikembalikan ke default");
    } catch {
      toast.error("Gagal reset settings");
    } finally {
      setResetting(false);
    }
  }

  return (
    <RoleGuard allowed={["ADMIN", "SUPERVISOR"]}>
      <div className="space-y-6 animate-enter">
        <div className="page-header flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-2xl font-semibold tracking-tight text-slate-900 md:text-3xl">Settings</h1>
            <p className="text-sm text-muted-foreground">Konfigurasi bisnis, operasional, dan notifikasi aplikasi.</p>
          </div>
          <Button variant="outline" onClick={handleResetSettings} disabled={resetting || loading}>
            {resetting ? "Mereset..." : "Reset Default"}
          </Button>
        </div>

        {loading ? (
          <div className="premium-panel rounded-[10px] p-8 text-sm text-muted-foreground">Memuat settings...</div>
        ) : (
          <div className="grid gap-6 xl:grid-cols-3">
            <div className="space-y-6 xl:col-span-2">
              <Tabs defaultValue="business" className="space-y-3">
                <TabsList>
                  <TabsTrigger value="business">Profil Bisnis</TabsTrigger>
                  <TabsTrigger value="operations">Operasional</TabsTrigger>
                  <TabsTrigger value="notifications">Notifikasi</TabsTrigger>
                </TabsList>

                <TabsContent value="business">
                  <Card>
                    <CardHeader>
                      <CardTitle>Profil Bisnis</CardTitle>
                      <CardDescription>Data identitas yang dipakai di invoice dan komunikasi pelanggan.</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <div className="grid gap-4 md:grid-cols-2">
                        <div className="space-y-2">
                          <Label htmlFor="brand-name" required>Nama Brand</Label>
                          <Input
                            id="brand-name"
                            required
                            value={businessForm.brandName}
                            onChange={(event) => setBusinessForm((prev) => ({ ...prev, brandName: event.target.value }))}
                          />
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="invoice-prefix" required>Prefix Invoice</Label>
                          <Input
                            id="invoice-prefix"
                            required
                            value={businessForm.invoicePrefix}
                            onChange={(event) =>
                              setBusinessForm((prev) => ({
                                ...prev,
                                invoicePrefix: event.target.value.toUpperCase().replace(/\s/g, "")
                              }))
                            }
                          />
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="business-phone" required>No. Kontak</Label>
                          <Input
                            id="business-phone"
                            required
                            value={businessForm.phone}
                            onChange={(event) => setBusinessForm((prev) => ({ ...prev, phone: event.target.value }))}
                          />
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="business-email" required>Email</Label>
                          <Input
                            id="business-email"
                            required
                            type="email"
                            aria-invalid={!isEmailValid(businessForm.email)}
                            value={businessForm.email}
                            onChange={(event) => setBusinessForm((prev) => ({ ...prev, email: event.target.value }))}
                          />
                          {!isEmailValid(businessForm.email) ? (
                            <p className="text-xs text-destructive">Format email belum valid.</p>
                          ) : null}
                        </div>
                        <div className="space-y-2 md:col-span-2">
                          <Label htmlFor="business-address" required>Alamat Utama</Label>
                          <Input
                            id="business-address"
                            required
                            value={businessForm.address}
                            onChange={(event) => setBusinessForm((prev) => ({ ...prev, address: event.target.value }))}
                          />
                        </div>
                      </div>
                      <Button onClick={saveBusinessSettings} disabled={!canSaveBusiness}>
                        {savingSection === "business" ? "Menyimpan..." : "Simpan Profil Bisnis"}
                      </Button>
                    </CardContent>
                  </Card>
                </TabsContent>

                <TabsContent value="operations">
                  <Card>
                    <CardHeader>
                      <CardTitle>Operasional Default</CardTitle>
                      <CardDescription>Nilai awal saat membuat order baru agar kerja tim lebih cepat.</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <div className="grid gap-4 md:grid-cols-2">
                        <div className="space-y-2">
                          <Label htmlFor="default-service" required>Layanan Default</Label>
                          <Select
                            value={operationsForm.defaultServiceType}
                            onValueChange={(value) =>
                              setOperationsForm((prev) => ({
                                ...prev,
                                defaultServiceType: value as AppSettings["operations"]["defaultServiceType"]
                              }))
                            }
                          >
                            <SelectTrigger id="default-service">
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="KILOAN">Kiloan</SelectItem>
                              <SelectItem value="SATUAN">Satuan</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="processing-sla" required>SLA Pengerjaan (hari)</Label>
                          <Input
                            id="processing-sla"
                            type="number"
                            min={1}
                            max={7}
                            required
                            value={operationsForm.processingSlaDays}
                            onChange={(event) =>
                              setOperationsForm((prev) => ({
                                ...prev,
                                processingSlaDays: Number(event.target.value) || 0
                              }))
                            }
                          />
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="price-per-kg" required>Harga Default per Kg</Label>
                          <RupiahInput
                            id="price-per-kg"
                            required
                            allowEmpty={false}
                            value={operationsForm.defaultPricePerKg}
                            onValueChange={(value) =>
                              setOperationsForm((prev) => ({ ...prev, defaultPricePerKg: Number.isFinite(value) ? value : 0 }))
                            }
                          />
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="default-discount" required>Diskon Default</Label>
                          <RupiahInput
                            id="default-discount"
                            required
                            allowEmpty={false}
                            value={operationsForm.defaultDiscount}
                            onValueChange={(value) =>
                              setOperationsForm((prev) => ({ ...prev, defaultDiscount: Number.isFinite(value) ? value : 0 }))
                            }
                          />
                        </div>
                      </div>
                      <label className="flex items-center gap-2 rounded-[10px] border border-white/80 bg-white/70 p-3 text-sm shadow-[0_6px_14px_rgba(15,23,42,0.05)]">
                        <input
                          type="checkbox"
                          className="accent-primary"
                          checked={operationsForm.autoAddPickupDelivery}
                          onChange={(event) =>
                            setOperationsForm((prev) => ({ ...prev, autoAddPickupDelivery: event.target.checked }))
                          }
                        />
                        Aktifkan opsi antar-jemput otomatis saat buka form order baru.
                      </label>
                      <Button onClick={saveOperationalSettings} disabled={!canSaveOperations}>
                        {savingSection === "operations" ? "Menyimpan..." : "Simpan Operasional"}
                      </Button>
                    </CardContent>
                  </Card>
                </TabsContent>

                <TabsContent value="notifications">
                  <Card>
                    <CardHeader>
                      <CardTitle>Notifikasi & Reminder</CardTitle>
                      <CardDescription>Kontrol trigger notifikasi internal untuk tim operasional.</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <div className="grid gap-2">
                        <label className="flex items-center gap-2 rounded-[10px] border border-white/80 bg-white/70 p-3 text-sm shadow-[0_6px_14px_rgba(15,23,42,0.05)]">
                          <input
                            type="checkbox"
                            className="accent-primary"
                            checked={notificationsForm.sendOrderCreated}
                            onChange={(event) =>
                              setNotificationsForm((prev) => ({ ...prev, sendOrderCreated: event.target.checked }))
                            }
                          />
                          Kirim notifikasi saat order baru dibuat.
                        </label>
                        <label className="flex items-center gap-2 rounded-[10px] border border-white/80 bg-white/70 p-3 text-sm shadow-[0_6px_14px_rgba(15,23,42,0.05)]">
                          <input
                            type="checkbox"
                            className="accent-primary"
                            checked={notificationsForm.sendOrderReady}
                            onChange={(event) =>
                              setNotificationsForm((prev) => ({ ...prev, sendOrderReady: event.target.checked }))
                            }
                          />
                          Kirim notifikasi saat order siap diambil.
                        </label>
                        <label className="flex items-center gap-2 rounded-[10px] border border-white/80 bg-white/70 p-3 text-sm shadow-[0_6px_14px_rgba(15,23,42,0.05)]">
                          <input
                            type="checkbox"
                            className="accent-primary"
                            checked={notificationsForm.sendPaymentReceived}
                            onChange={(event) =>
                              setNotificationsForm((prev) => ({ ...prev, sendPaymentReceived: event.target.checked }))
                            }
                          />
                          Kirim notifikasi saat pembayaran diterima.
                        </label>
                        <label className="flex items-center gap-2 rounded-[10px] border border-white/80 bg-white/70 p-3 text-sm shadow-[0_6px_14px_rgba(15,23,42,0.05)]">
                          <input
                            type="checkbox"
                            className="accent-primary"
                            checked={notificationsForm.lowStockAlert}
                            onChange={(event) =>
                              setNotificationsForm((prev) => ({ ...prev, lowStockAlert: event.target.checked }))
                            }
                          />
                          Aktifkan alert stok minimum untuk inventory.
                        </label>
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="due-reminder-hours" required>Reminder sebelum due time (jam)</Label>
                        <Input
                          id="due-reminder-hours"
                          type="number"
                          min={1}
                          max={72}
                          required
                          value={notificationsForm.dueReminderHours}
                          onChange={(event) =>
                            setNotificationsForm((prev) => ({
                              ...prev,
                              dueReminderHours: Number(event.target.value) || 0
                            }))
                          }
                        />
                      </div>
                      <Button onClick={saveNotificationSettings} disabled={!canSaveNotifications}>
                        {savingSection === "notifications" ? "Menyimpan..." : "Simpan Notifikasi"}
                      </Button>
                    </CardContent>
                  </Card>
                </TabsContent>
              </Tabs>
            </div>

            <div className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle>Status Konfigurasi</CardTitle>
                  <CardDescription>Ringkasan settings aktif saat ini.</CardDescription>
                </CardHeader>
                <CardContent className="space-y-3 text-sm">
                  <div className="flex items-center justify-between rounded-[10px] border border-white/80 bg-white/70 px-3 py-2">
                    <span className="text-muted-foreground">Mode</span>
                    <span className="font-semibold text-slate-900">Mock API + localStorage</span>
                  </div>
                  <div className="flex items-center justify-between rounded-[10px] border border-white/80 bg-white/70 px-3 py-2">
                    <span className="text-muted-foreground">Default Layanan</span>
                    <span className="font-semibold text-slate-900">{operationsForm.defaultServiceType}</span>
                  </div>
                  <div className="flex items-center justify-between rounded-[10px] border border-white/80 bg-white/70 px-3 py-2">
                    <span className="text-muted-foreground">Auto Pickup</span>
                    <span className="font-semibold text-slate-900">{operationsForm.autoAddPickupDelivery ? "Aktif" : "Nonaktif"}</span>
                  </div>
                  <div className="rounded-[10px] border border-white/80 bg-white/70 px-3 py-2">
                    <p className="text-muted-foreground">Terakhir diperbarui</p>
                    <p className="font-semibold text-slate-900">
                      {settings ? new Date(settings.updatedAt).toLocaleString("id-ID") : "-"}
                    </p>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Saran Menu Setting</CardTitle>
                  <CardDescription>Daftar modul next yang paling berdampak untuk operasional.</CardDescription>
                </CardHeader>
                <CardContent className="space-y-3">
                  {suggestedMenus.map((item) => (
                    <div key={item.title} className="rounded-[10px] border border-white/80 bg-white/70 p-3">
                      <p className="text-sm font-semibold text-slate-900">{item.title}</p>
                      <p className="mt-1 text-sm text-muted-foreground">{item.description}</p>
                      <p className="mt-2 text-xs font-semibold text-blue-700">{item.priority}</p>
                    </div>
                  ))}
                </CardContent>
              </Card>
            </div>
          </div>
        )}
      </div>
    </RoleGuard>
  );
}
