import { outlets } from "@/mock/data";
import { seed } from "@/mock/data";

export const DEMO_DEFAULT_PASSWORD = "laundry123";

const seeded = seed();
const credentials = Object.fromEntries(
  seeded.users.map((user) => [user.email.toLowerCase(), DEMO_DEFAULT_PASSWORD])
) as Record<string, string>;

export const mockDb = {
  users: seeded.users,
  credentials,
  customers: seeded.customers,
  orders: seeded.orders,
  inventory: seeded.inventory,
  inventoryTxns: seeded.inventoryTxns,
  deliveryTasks: seeded.deliveryTasks,
  payments: seeded.payments,
  notifications: seeded.notifications,
  outlets
};

export type MockDb = typeof mockDb;
