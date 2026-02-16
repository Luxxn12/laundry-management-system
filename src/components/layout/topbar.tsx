"use client";

import { useEffect, useState } from "react";
import { Bell, ChevronDown, LogOut, Store } from "lucide-react";
import { usePathname } from "next/navigation";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { setActiveOutlet } from "@/store/slices/uiSlice";
import { logout as logoutAction } from "@/store/slices/authSlice";
import { setNotifications } from "@/store/slices/notificationsSlice";
import { listOutlets } from "@/services/outlets.service";
import { listNotifications } from "@/services/notifications.service";
import type { Outlet } from "@/types";
import { Button } from "@/components/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Breadcrumbs } from "@/components/layout/breadcrumbs";
import { MobileNav } from "@/components/layout/mobile-nav";
import { navItems } from "@/components/layout/nav-items";
import Link from "next/link";

export function Topbar() {
  const dispatch = useAppDispatch();
  const pathname = usePathname();
  const user = useAppSelector((state) => state.auth.user);
  const activeOutlet = useAppSelector((state) => state.ui.activeOutlet);
  const unreadCount = useAppSelector((state) => state.notifications.items.filter((item) => !item.read).length);
  const [outlets, setOutlets] = useState<Outlet[]>([]);
  const currentLabel = navItems.find((item) => pathname.startsWith(item.href))?.label ?? "Home";

  useEffect(() => {
    listOutlets().then((data) => {
      setOutlets(data);
      if (!activeOutlet) {
        dispatch(setActiveOutlet(data[0]?.id ?? null));
      }
    });
  }, [dispatch, activeOutlet]);

  useEffect(() => {
    listNotifications().then((data) => dispatch(setNotifications(data)));
  }, [dispatch, pathname]);

  return (
    <header className="z-40 shrink-0 border-b border-white/70 bg-gradient-to-r from-white/85 via-slate-50/90 to-cyan-50/80 shadow-[0_10px_22px_rgba(15,23,42,0.08)] backdrop-blur-xl print:hidden">
      <div className="mx-auto flex w-full min-w-0 max-w-[1600px] flex-col gap-3 px-4 py-3 md:h-[74px] md:flex-row md:items-center md:justify-between md:px-6">
        <div className="flex min-w-0 items-center gap-2">
          <MobileNav />
          <div className="flex h-9 w-9 items-center justify-center rounded-[10px] bg-blue-600 text-primary-foreground shadow-[0_8px_18px_rgba(30,64,175,0.3)] md:hidden">
            L
          </div>
          <div className="md:hidden">
            <div className="text-[10px] uppercase tracking-wide text-muted-foreground">
              {user?.role ?? "ROLE"}
            </div>
            <div className="text-sm font-semibold text-slate-900">{currentLabel}</div>
          </div>
          <div className="hidden md:flex">
            <Breadcrumbs />
          </div>
        </div>
        <div className="flex w-full min-w-0 flex-col gap-2 sm:flex-row sm:items-center sm:justify-end md:w-auto">
          <Select
            value={activeOutlet ?? undefined}
            onValueChange={(value) => dispatch(setActiveOutlet(value))}
          >
            <SelectTrigger className="h-11 w-full gap-2 rounded-[10px] border-white/80 bg-white/85 sm:w-[220px]">
              <Store className="h-4 w-4 text-blue-600" />
              <SelectValue placeholder="Pilih outlet" />
            </SelectTrigger>
            <SelectContent>
              {outlets.map((outlet) => (
                <SelectItem key={outlet.id} value={outlet.id}>
                  {outlet.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <div className="flex items-center justify-end gap-2">
            <Link href="/notifications">
              <Button
                variant="outline"
                size="icon"
                className="relative rounded-[10px] border-white/80 bg-white/85 shadow-none"
                aria-label={unreadCount > 0 ? `Notifikasi baru ${unreadCount}` : "Notifikasi"}
              >
                <Bell className="h-4 w-4" />
                {unreadCount > 0 ? (
                  <span className="absolute -right-1.5 -top-1.5 inline-flex min-w-5 items-center justify-center rounded-full bg-red-500 px-1 text-[10px] font-semibold leading-5 text-white">
                    {unreadCount > 99 ? "99+" : unreadCount}
                  </span>
                ) : null}
              </Button>
            </Link>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="outline" className="h-11 gap-3 rounded-[10px] border-white/80 bg-white/85 pl-3 pr-2 shadow-none">
                  <div className="min-w-0 text-left">
                    <div className="text-[11px] uppercase tracking-wide text-muted-foreground">
                      {user?.role ?? "ROLE"}
                    </div>
                    <div className="truncate text-sm font-semibold text-slate-900">{user?.name ?? "User"}</div>
                  </div>
                  <ChevronDown className="h-4 w-4 shrink-0" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem
                  onClick={() => {
                    window.localStorage.removeItem("lms_session");
                    dispatch(logoutAction());
                  }}
                >
                  <LogOut className="mr-2 h-4 w-4" />
                  Logout
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
      </div>
    </header>
  );
}
