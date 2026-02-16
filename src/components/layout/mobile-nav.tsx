"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetClose, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { cn } from "@/lib/utils";
import { useAppSelector } from "@/store/hooks";
import {
  navItems,
  navItemActiveClass,
  navItemBaseClass,
  navItemInactiveClass
} from "@/components/layout/nav-items";

export function MobileNav() {
  const pathname = usePathname();
  const role = useAppSelector((state) => state.auth.role);

  return (
    <Sheet>
      <SheetTrigger asChild>
        <Button variant="outline" size="icon" className="rounded-[10px] border-white/80 bg-white/85 md:hidden">
          <Menu className="h-4 w-4" />
        </Button>
      </SheetTrigger>
      <SheetContent side="left" className="flex w-[85%] flex-col gap-4 bg-white/95 px-4 py-5 backdrop-blur-xl">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-[10px] bg-blue-600 text-primary-foreground shadow-[0_8px_18px_rgba(30,64,175,0.28)]">
            L
          </div>
          <div>
            <p className="text-sm font-semibold">Laundry LMS</p>
            <p className="text-xs uppercase tracking-[0.1em] text-muted-foreground">Premium Operations</p>
          </div>
        </div>
        <nav className="flex-1 space-y-1.5 overflow-y-auto pr-1 no-scrollbar">
          {navItems
            .filter((item) => (role ? item.roles.includes(role) : true))
            .map((item) => {
              const active = pathname.startsWith(item.href);
              return (
                <SheetClose key={item.href} asChild>
                  <Link
                    href={item.href}
                    className={cn(
                      navItemBaseClass,
                      active ? navItemActiveClass : navItemInactiveClass
                    )}
                  >
                    {item.icon}
                    <span>{item.label}</span>
                  </Link>
                </SheetClose>
              );
            })}
        </nav>
        <div className="rounded-[10px] border border-white/80 bg-white/75 px-3 py-2 text-xs text-muted-foreground">
          Version 0.1.0
        </div>
      </SheetContent>
    </Sheet>
  );
}
