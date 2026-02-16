import type { Role } from "@/types";
import type { ReactNode } from "react";
import {
  LayoutDashboard,
  ClipboardList,
  Users,
  Package,
  Truck,
  BarChart3,
  Bell,
  Settings,
  Store,
  UserCog
} from "lucide-react";

export type NavItem = {
  label: string;
  href: string;
  icon: ReactNode;
  roles: Role[];
};

export const navItems: NavItem[] = [
  { label: "Dashboard", href: "/dashboard", icon: <LayoutDashboard className="h-[18px] w-[18px]" />, roles: ["ADMIN", "SUPERVISOR", "OPERATOR", "COURIER"] },
  { label: "Orders", href: "/orders", icon: <ClipboardList className="h-[18px] w-[18px]" />, roles: ["ADMIN", "SUPERVISOR", "OPERATOR"] },
  { label: "Customers", href: "/customers", icon: <Users className="h-[18px] w-[18px]" />, roles: ["ADMIN", "SUPERVISOR", "OPERATOR"] },
  { label: "Staff", href: "/staff", icon: <UserCog className="h-[18px] w-[18px]" />, roles: ["ADMIN", "SUPERVISOR"] },
  { label: "Outlets", href: "/outlets", icon: <Store className="h-[18px] w-[18px]" />, roles: ["ADMIN", "SUPERVISOR"] },
  { label: "Inventory", href: "/inventory", icon: <Package className="h-[18px] w-[18px]" />, roles: ["ADMIN", "SUPERVISOR", "OPERATOR"] },
  { label: "Delivery", href: "/delivery", icon: <Truck className="h-[18px] w-[18px]" />, roles: ["ADMIN", "SUPERVISOR", "COURIER"] },
  { label: "Reports", href: "/reports", icon: <BarChart3 className="h-[18px] w-[18px]" />, roles: ["ADMIN", "SUPERVISOR"] },
  { label: "Notifications", href: "/notifications", icon: <Bell className="h-[18px] w-[18px]" />, roles: ["ADMIN", "SUPERVISOR", "OPERATOR", "COURIER"] },
  { label: "Settings", href: "/settings", icon: <Settings className="h-[18px] w-[18px]" />, roles: ["ADMIN", "SUPERVISOR"] }
];

export const navItemBaseClass =
  "group flex items-center gap-3 rounded-[10px] px-3.5 py-2.5 text-[13px] font-semibold tracking-[0.01em] transition-all duration-200";
export const navItemActiveClass =
  "bg-blue-600 text-white shadow-[0_10px_20px_rgba(37,99,235,0.28)]";
export const navItemInactiveClass =
  "text-slate-700 hover:bg-white hover:text-blue-700 hover:shadow-[0_8px_16px_rgba(30,64,175,0.1)]";
