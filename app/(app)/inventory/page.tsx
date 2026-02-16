"use client";

import { useEffect, useState } from "react";
import { listInventory, listInventoryTxns, createInventoryTxn } from "@/services/inventory.service";
import type { InventoryItem, InventoryTxn } from "@/types";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { DataTable } from "@/components/data-table/data-table";
import { ColumnDef } from "@tanstack/react-table";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";

export default function InventoryPage() {
  const [items, setItems] = useState<InventoryItem[]>([]);
  const [selectedItem, setSelectedItem] = useState<InventoryItem | null>(null);
  const [txns, setTxns] = useState<InventoryTxn[]>([]);
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ type: "IN", qty: 1, note: "" });
  const [saving, setSaving] = useState(false);

  const canSaveTxn =
    !!selectedItem &&
    (form.type === "IN" || form.type === "OUT") &&
    Number.isFinite(form.qty) &&
    form.qty > 0 &&
    !saving;

  useEffect(() => {
    listInventory().then(setItems);
  }, []);

  useEffect(() => {
    if (selectedItem) {
      listInventoryTxns(selectedItem.id).then(setTxns);
    }
  }, [selectedItem]);

  const columns: ColumnDef<InventoryItem>[] = [
    { accessorKey: "name", header: "Item" },
    { accessorKey: "unit", header: "Unit" },
    {
      accessorKey: "stock",
      header: "Stock",
      cell: ({ row }) => (
        <div className="flex items-center gap-2">
          {row.original.stock}
          {row.original.stock <= row.original.minStock ? <Badge variant="destructive">Low</Badge> : null}
        </div>
      )
    },
    {
      id: "actions",
      header: "Aksi",
      cell: ({ row }) => (
        <Button
          size="sm"
          variant="outline"
          onClick={() => {
            setSelectedItem(row.original);
            setOpen(true);
          }}
        >
          Update Stock
        </Button>
      )
    }
  ];

  const txnColumns: ColumnDef<InventoryTxn>[] = [
    { accessorKey: "type", header: "Tipe" },
    { accessorKey: "qty", header: "Qty" },
    { accessorKey: "note", header: "Catatan" },
    {
      accessorKey: "createdAt",
      header: "Waktu",
      cell: ({ row }) => new Date(row.original.createdAt).toLocaleString("id-ID")
    }
  ];

  return (
    <div className="space-y-6 animate-enter">
      <div className="page-header">
        <h1 className="text-2xl font-semibold tracking-tight text-slate-900 md:text-3xl">Inventory</h1>
        <p className="text-sm text-muted-foreground">Stok bahan dan transaksi inventory.</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-sm">Daftar Inventory</CardTitle>
        </CardHeader>
        <CardContent>
          <DataTable columns={columns} data={items} searchKey="name" />
        </CardContent>
      </Card>

      {selectedItem ? (
        <Card>
          <CardHeader>
            <CardTitle className="text-sm">History: {selectedItem.name}</CardTitle>
          </CardHeader>
          <CardContent>
            <DataTable columns={txnColumns} data={txns} />
          </CardContent>
        </Card>
      ) : null}

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Update Stock</DialogTitle>
          </DialogHeader>
          <div className="space-y-2">
            <Label htmlFor="inventory-type" required>Tipe Transaksi</Label>
            <Select value={form.type} onValueChange={(value) => setForm({ ...form, type: value })}>
              <SelectTrigger id="inventory-type">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="IN">Stock Masuk</SelectItem>
                <SelectItem value="OUT">Stock Keluar</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <Label htmlFor="inventory-qty" required>Qty</Label>
            <Input
              id="inventory-qty"
              type="number"
              required
              value={form.qty}
              onChange={(event) => setForm({ ...form, qty: Number(event.target.value) })}
              placeholder="Qty"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="inventory-note">Catatan</Label>
            <Input
              id="inventory-note"
              value={form.note}
              onChange={(event) => setForm({ ...form, note: event.target.value })}
              placeholder="Catatan"
            />
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setOpen(false)}>Batal</Button>
            <Button
              disabled={!canSaveTxn}
              onClick={async () => {
                if (!selectedItem || !canSaveTxn) return;
                setSaving(true);
                try {
                  await createInventoryTxn(selectedItem.id, {
                    type: form.type as "IN" | "OUT",
                    qty: form.qty,
                    note: form.note
                  });
                  const updated = await listInventory();
                  setItems(updated);
                  const history = await listInventoryTxns(selectedItem.id);
                  setTxns(history);
                  setOpen(false);
                  toast.success("Stock diperbarui");
                } catch {
                  toast.error("Gagal memperbarui stock");
                } finally {
                  setSaving(false);
                }
              }}
            >
              {saving ? "Menyimpan..." : "Simpan"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
