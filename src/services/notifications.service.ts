import { mockDb } from "@/mock";
import { withDelay } from "@/services/service-utils";
import type { Notification } from "@/types";

function cloneNotification(item: Notification): Notification {
  return { ...item };
}

export async function listNotifications() {
  return withDelay(mockDb.notifications.map(cloneNotification));
}

export async function markNotificationRead(id: string) {
  const index = mockDb.notifications.findIndex((item) => item.id === id);
  if (index === -1) return withDelay(null);

  const updated = { ...mockDb.notifications[index], read: true };
  mockDb.notifications[index] = updated;
  return withDelay(cloneNotification(updated));
}
