import { mockDb } from "@/mock";
import { withDelay } from "@/services/service-utils";

export async function listDeliveryTasks() {
  return withDelay([...mockDb.deliveryTasks]);
}

export async function assignCourier(taskId: string, courierId: string) {
  const task = mockDb.deliveryTasks.find((item) => item.id === taskId);
  if (!task) return withDelay(null);
  task.assignedCourierId = courierId;
  return withDelay(task);
}

export async function updateDeliveryStatus(taskId: string, status: "PICKED_UP" | "EN_ROUTE" | "DELIVERED") {
  const task = mockDb.deliveryTasks.find((item) => item.id === taskId);
  if (!task) return withDelay(null);
  task.status = status;
  return withDelay(task);
}
