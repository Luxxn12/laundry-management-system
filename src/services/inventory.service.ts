import { nanoid } from "nanoid";
import { mockDb } from "@/mock";
import { withDelay } from "@/services/service-utils";
import type { InventoryTxnInput } from "@/types";

export async function listInventory(outletId?: string) {
  let data = [...mockDb.inventory];
  if (outletId) {
    data = data.filter((item) => item.outletId === outletId);
  }
  return withDelay(data);
}

export async function listInventoryTxns(itemId: string) {
  return withDelay(mockDb.inventoryTxns.filter((txn) => txn.itemId === itemId));
}

export async function createInventoryTxn(itemId: string, input: InventoryTxnInput) {
  const item = mockDb.inventory.find((inv) => inv.id === itemId);
  if (!item) return withDelay(null);
  const txn = {
    id: nanoid(),
    itemId,
    type: input.type,
    qty: input.qty,
    note: input.note,
    createdAt: new Date().toISOString()
  };
  mockDb.inventoryTxns.unshift(txn);
  item.stock = input.type === "IN" ? item.stock + input.qty : Math.max(item.stock - input.qty, 0);
  return withDelay(txn);
}
