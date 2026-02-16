"use client";

import { useEffect, useState } from "react";
import { listDeliveryTasks, assignCourier, updateDeliveryStatus } from "@/services/delivery.service";
import { listUsers } from "@/services/users.service";
import type { DeliveryTask, User } from "@/types";
import { useAppSelector } from "@/store/hooks";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { toast } from "sonner";

const deliveryStatuses = ["PICKED_UP", "EN_ROUTE", "DELIVERED"] as const;

export default function DeliveryPage() {
  const role = useAppSelector((state) => state.auth.role);
  const user = useAppSelector((state) => state.auth.user);
  const [tasks, setTasks] = useState<DeliveryTask[]>([]);
  const [couriers, setCouriers] = useState<User[]>([]);

  useEffect(() => {
    listDeliveryTasks().then(setTasks);
    listUsers().then((data) => setCouriers(data.filter((u) => u.role === "COURIER")));
  }, []);

  const filteredTasks = role === "COURIER" && user
    ? tasks.filter((task) => task.assignedCourierId === user.id)
    : tasks;

  return (
    <div className="space-y-6 animate-enter">
      <div className="page-header">
        <h1 className="text-2xl font-semibold tracking-tight text-slate-900 md:text-3xl">Delivery & Pickup</h1>
        <p className="text-sm text-muted-foreground">Task pickup dan delivery untuk courier.</p>
      </div>

      <div className="grid gap-4">
        {filteredTasks.map((task) => (
          <Card key={task.id}>
            <CardHeader>
              <CardTitle className="text-sm">Task {task.type}</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="text-sm">
                <div className="font-semibold">Order: {task.orderId}</div>
                <div className="text-muted-foreground">Alamat: {task.address}</div>
                <div className="text-muted-foreground">Status: {task.status}</div>
              </div>
              <div className="flex flex-wrap gap-2">
                <a
                  className="text-sm font-medium text-primary underline"
                  href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(task.address)}`}
                  target="_blank"
                  rel="noreferrer"
                >
                  Buka Google Maps
                </a>
                {(role === "ADMIN" || role === "SUPERVISOR") && (
                  <Select
                    value={task.assignedCourierId ?? ""}
                    onValueChange={async (value) => {
                      await assignCourier(task.id, value);
                      const updated = await listDeliveryTasks();
                      setTasks(updated);
                      toast.success("Courier ditugaskan");
                    }}
                  >
                    <SelectTrigger className="h-8 w-[200px]">
                      <SelectValue placeholder="Assign courier" />
                    </SelectTrigger>
                    <SelectContent>
                      {couriers.map((courier) => (
                        <SelectItem key={courier.id} value={courier.id}>
                          {courier.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                )}
                <Select
                  value={task.status}
                  onValueChange={async (value) => {
                    await updateDeliveryStatus(task.id, value as (typeof deliveryStatuses)[number]);
                    const updated = await listDeliveryTasks();
                    setTasks(updated);
                    toast.success("Status pengantaran diperbarui");
                  }}
                >
                  <SelectTrigger className="h-8 w-[180px]">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {deliveryStatuses.map((status) => (
                      <SelectItem key={status} value={status}>
                        {status}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
