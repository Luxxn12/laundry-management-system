"use client";

import { useEffect, useState } from "react";
import { listOutlets, createOutlet } from "@/services/outlets.service";
import type { Outlet } from "@/types";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { DataTable } from "@/components/data-table/data-table";
import { ColumnDef } from "@tanstack/react-table";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";

export default function OutletsPage() {
  const [outlets, setOutlets] = useState<Outlet[]>([]);
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ name: "", city: "", address: "" });
  const [saving, setSaving] = useState(false);

  const canSaveOutlet =
    form.name.trim().length > 0 &&
    form.city.trim().length > 0 &&
    form.address.trim().length > 0 &&
    !saving;

  useEffect(() => {
    listOutlets().then(setOutlets);
  }, []);

  const columns: ColumnDef<Outlet>[] = [
    { accessorKey: "name", header: "Outlet" },
    { accessorKey: "city", header: "Kota" },
    { accessorKey: "address", header: "Alamat" },
    { accessorKey: "isActive", header: "Status", cell: ({ row }) => (row.original.isActive ? "Active" : "Inactive") }
  ];

  return (
    <div className="space-y-6 animate-enter">
      <div className="page-header flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900 md:text-3xl">Outlets</h1>
          <p className="text-sm text-muted-foreground">Manajemen cabang dan lokasi.</p>
        </div>
        <Button onClick={() => setOpen(true)}>+ Outlet</Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-sm">Daftar Outlet</CardTitle>
        </CardHeader>
        <CardContent>
          <DataTable columns={columns} data={outlets} />
        </CardContent>
      </Card>

      <Sheet open={open} onOpenChange={setOpen}>
        <SheetContent>
          <SheetHeader>
            <SheetTitle>Tambah Outlet</SheetTitle>
          </SheetHeader>
          <div className="space-y-3 py-4">
            <div className="space-y-2">
              <Label htmlFor="outlet-name" required>Nama</Label>
              <Input id="outlet-name" required placeholder="Nama" value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="outlet-city" required>Kota</Label>
              <Input id="outlet-city" required placeholder="Kota" value={form.city} onChange={(event) => setForm({ ...form, city: event.target.value })} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="outlet-address" required>Alamat</Label>
              <Input id="outlet-address" required placeholder="Alamat" value={form.address} onChange={(event) => setForm({ ...form, address: event.target.value })} />
            </div>
            <Button
              disabled={!canSaveOutlet}
              onClick={async () => {
                if (!canSaveOutlet) return;
                setSaving(true);
                try {
                  const outlet = await createOutlet({
                    name: form.name.trim(),
                    city: form.city.trim(),
                    address: form.address.trim()
                  });
                  setOutlets((prev) => [...prev, outlet]);
                  setForm({ name: "", city: "", address: "" });
                  setOpen(false);
                  toast.success("Outlet ditambahkan");
                } catch {
                  toast.error("Gagal menambahkan outlet");
                } finally {
                  setSaving(false);
                }
              }}
            >
              {saving ? "Menyimpan..." : "Simpan"}
            </Button>
          </div>
        </SheetContent>
      </Sheet>
    </div>
  );
}
