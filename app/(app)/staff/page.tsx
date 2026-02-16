"use client";

import { useEffect, useState } from "react";
import { listUsers, createUser } from "@/services/users.service";
import type { User, Role } from "@/types";
import { RoleGuard } from "@/components/layout/role-guard";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetFooter } from "@/components/ui/sheet";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { DataTable } from "@/components/data-table/data-table";
import { ColumnDef } from "@tanstack/react-table";
import { toast } from "sonner";

const roles: Role[] = ["ADMIN", "SUPERVISOR", "OPERATOR", "COURIER"];

export default function StaffPage() {
  const [users, setUsers] = useState<User[]>([]);
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ name: "", email: "", password: "", role: "OPERATOR" as Role });
  const [saving, setSaving] = useState(false);

  const isEmailValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim());
  const isPasswordValid = form.password.trim().length >= 6;
  const canSaveUser = form.name.trim().length > 0 && isEmailValid && isPasswordValid && !!form.role && !saving;

  useEffect(() => {
    listUsers().then(setUsers);
  }, []);

  const columns: ColumnDef<User>[] = [
    { accessorKey: "name", header: "Nama" },
    { accessorKey: "email", header: "Email" },
    { accessorKey: "role", header: "Role" }
  ];

  return (
    <RoleGuard allowed={["ADMIN", "SUPERVISOR"]}>
      <div className="space-y-6 animate-enter">
        <div className="page-header flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-semibold tracking-tight text-slate-900 md:text-3xl">Staff & Roles</h1>
            <p className="text-sm text-muted-foreground">Kelola user dan role akses.</p>
          </div>
          <Button onClick={() => setOpen(true)}>+ Tambah User</Button>
        </div>

        <Card>
          <CardHeader>
            <CardTitle className="text-sm">Daftar Staff</CardTitle>
          </CardHeader>
          <CardContent>
            <DataTable columns={columns} data={users} searchKey="name" />
          </CardContent>
        </Card>

        <Sheet open={open} onOpenChange={setOpen}>
          <SheetContent>
            <SheetHeader>
              <SheetTitle>User Baru</SheetTitle>
            </SheetHeader>
            <div className="space-y-3 py-4">
              <div className="space-y-2">
                <Label htmlFor="staff-name" required>Nama</Label>
                <Input
                  id="staff-name"
                  required
                  placeholder="Nama"
                  value={form.name}
                  onChange={(event) => setForm((prev) => ({ ...prev, name: event.target.value }))}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="staff-email" required>Email</Label>
                <Input
                  id="staff-email"
                  required
                  placeholder="Email"
                  value={form.email}
                  onChange={(event) => setForm((prev) => ({ ...prev, email: event.target.value }))}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="staff-password" required>Password</Label>
                <Input
                  id="staff-password"
                  type="password"
                  required
                  placeholder="Minimal 6 karakter"
                  value={form.password}
                  onChange={(event) => setForm((prev) => ({ ...prev, password: event.target.value }))}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="staff-role" required>Role</Label>
                <Select value={form.role} onValueChange={(value) => setForm((prev) => ({ ...prev, role: value as Role }))}>
                  <SelectTrigger id="staff-role">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {roles.map((role) => (
                      <SelectItem key={role} value={role}>
                        {role}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
            <SheetFooter>
              <Button
                disabled={!canSaveUser}
                onClick={async () => {
                  if (!canSaveUser) return;
                  setSaving(true);
                  try {
                    const user = await createUser({
                      name: form.name.trim(),
                      email: form.email.trim(),
                      password: form.password,
                      role: form.role
                    });
                    setUsers((prev) => [...prev, user]);
                    setForm({ name: "", email: "", password: "", role: "OPERATOR" });
                    setOpen(false);
                    toast.success("User ditambahkan");
                  } catch (error) {
                    const message = error instanceof Error ? error.message : "Gagal menambahkan user";
                    toast.error(message);
                  } finally {
                    setSaving(false);
                  }
                }}
              >
                {saving ? "Menyimpan..." : "Simpan"}
              </Button>
            </SheetFooter>
          </SheetContent>
        </Sheet>
      </div>
    </RoleGuard>
  );
}
