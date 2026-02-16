import type { Permission, Role } from "@/types";

export const rolePermissions: Record<Role, Permission[]> = {
  ADMIN: [
    "VIEW_REPORTS",
    "MANAGE_STAFF",
    "MANAGE_OUTLETS",
    "MANAGE_INVENTORY",
    "MANAGE_ORDERS",
    "MANAGE_DELIVERY",
    "VIEW_CUSTOMERS"
  ],
  SUPERVISOR: [
    "VIEW_REPORTS",
    "MANAGE_OUTLETS",
    "MANAGE_INVENTORY",
    "MANAGE_ORDERS",
    "MANAGE_DELIVERY",
    "VIEW_CUSTOMERS"
  ],
  OPERATOR: ["MANAGE_ORDERS", "VIEW_CUSTOMERS", "MANAGE_INVENTORY"],
  COURIER: ["MANAGE_DELIVERY"]
};

export function hasPermission(role: Role, permission: Permission) {
  return rolePermissions[role].includes(permission);
}
