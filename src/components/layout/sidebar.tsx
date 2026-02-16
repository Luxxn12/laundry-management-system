"use client";

import Link from "next/link";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { setSidebarCollapsed } from "@/store/slices/uiSlice";
import { ChevronLeft, ChevronRight } from "lucide-react";
import {
  navItems,
  navItemActiveClass,
  navItemBaseClass,
  navItemInactiveClass
} from "@/components/layout/nav-items";

export function Sidebar() {
  const pathname = usePathname();
  const dispatch = useAppDispatch();
  const collapsed = useAppSelector((state) => state.ui.sidebarCollapsed);
  const role = useAppSelector((state) => state.auth.role);
  const [touchedItem, setTouchedItem] = useState<string | null>(null);
  const clearTouchRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  function showTouchedLabel(href: string) {
    setTouchedItem(href);
    if (clearTouchRef.current) {
      clearTimeout(clearTouchRef.current);
    }
    clearTouchRef.current = setTimeout(() => {
      setTouchedItem(null);
    }, 1400);
  }

  useEffect(() => {
    return () => {
      if (clearTouchRef.current) {
        clearTimeout(clearTouchRef.current);
      }
    };
  }, []);

  return (
    <aside
      className={cn(
        "relative z-30 hidden h-full shrink-0 flex-col overflow-visible border-r border-white/60 bg-gradient-to-b from-white/95 via-slate-50/92 to-cyan-50/75 px-2 pb-3 pt-2 backdrop-blur-xl md:flex",
        "print:hidden",
        collapsed ? "w-24" : "w-72"
      )}
    >
      <div
        className={cn(
          "rounded-[10px] border border-white/70 bg-white/80 shadow-[0_10px_22px_rgba(15,23,42,0.08)]",
          collapsed ? "flex flex-col items-center gap-2 px-2 py-3" : "flex items-center justify-between px-3 py-3"
        )}
      >
        <div className="flex min-w-0 items-center gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-[10px]">
            <Image src="/logo.png" alt="Laundry LMS Logo" width={40} height={40} className="h-full w-full object-cover" />
          </div>
          {!collapsed && (
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold tracking-tight text-slate-900">Laundry LMS</p>
              <p className="truncate text-[11px] uppercase tracking-[0.12em] text-muted-foreground">Premium Operations</p>
            </div>
          )}
        </div>
        <button
          onClick={() => dispatch(setSidebarCollapsed(!collapsed))}
          className="rounded-[10px] border border-white/80 bg-white/90 p-1.5 text-muted-foreground transition hover:bg-white hover:text-foreground"
          aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
        >
          {collapsed ? <ChevronRight className="h-4 w-4" /> : <ChevronLeft className="h-4 w-4" />}
        </button>
      </div>
      <div className={cn("pt-3", collapsed && "flex justify-center")}>
        {!collapsed ? (
          <div className="rounded-[10px] border border-blue-100 bg-blue-50/70 px-3 py-2 text-[11px] font-semibold uppercase tracking-[0.12em] text-blue-700">
            {role ?? "Guest"}
          </div>
        ) : (
          <div className="h-2 w-2 rounded-full bg-blue-500" />
        )}
      </div>
      <nav className="flex-1 space-y-1.5 overflow-visible px-1 py-3">
        {navItems
          .filter((item) => (role ? item.roles.includes(role) : true))
          .map((item) => {
            const active = pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                title={collapsed ? item.label : undefined}
                className={cn(
                  navItemBaseClass,
                  "relative",
                  collapsed && "justify-center px-2.5 py-2.5",
                  active ? navItemActiveClass : navItemInactiveClass
                )}
                onTouchStart={() => {
                  if (!collapsed) return;
                  showTouchedLabel(item.href);
                }}
                onMouseEnter={() => {
                  if (!collapsed) return;
                  showTouchedLabel(item.href);
                }}
                onMouseLeave={() => {
                  if (!collapsed) return;
                  setTouchedItem((current) => (current === item.href ? null : current));
                }}
              >
                <span className={cn("shrink-0", collapsed && "opacity-95")}>{item.icon}</span>
                {!collapsed && <span>{item.label}</span>}
                {collapsed ? (
                  <span
                    className={cn(
                      "pointer-events-none absolute left-full top-1/2 z-50 ml-2 -translate-y-1/2 whitespace-nowrap rounded-md bg-blue-600 px-2 py-1 text-[11px] font-medium text-white shadow-lg transition-all duration-150",
                      touchedItem === item.href
                        ? "translate-x-0 opacity-100"
                        : "translate-x-1 opacity-0 group-hover:translate-x-0 group-hover:opacity-100"
                    )}
                  >
                    {item.label}
                  </span>
                ) : null}
              </Link>
            );
          })}
      </nav>
      {!collapsed && (
        <div className="rounded-[10px] border border-white/70 bg-white/70 px-3 py-3 text-xs text-muted-foreground shadow-[0_6px_16px_rgba(15,23,42,0.06)]">
          <p className="font-semibold text-slate-700">Version 0.1.0</p>
          <p className="mt-1">Enterprise interface preview</p>
        </div>
      )}
    </aside>
  );
}
