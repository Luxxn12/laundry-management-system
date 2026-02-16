import { mockDb } from "@/mock";
import { withDelay } from "@/services/service-utils";
import type { Outlet } from "@/types";

export async function listOutlets() {
  return withDelay([...mockDb.outlets]);
}

export async function updateOutlet(id: string, data: Partial<Outlet>) {
  const outlet = mockDb.outlets.find((item) => item.id === id);
  if (!outlet) return withDelay(null);
  Object.assign(outlet, data);
  return withDelay(outlet);
}

export async function createOutlet(data: Omit<Outlet, "id" | "isActive">) {
  const outlet: Outlet = {
    id: `outlet-${mockDb.outlets.length + 1}`,
    isActive: true,
    ...data
  };
  mockDb.outlets.push(outlet);
  return withDelay(outlet);
}
