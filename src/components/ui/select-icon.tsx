import * as React from "react";
import { ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";

type SelectWithIconProps = React.ComponentProps<"button"> & {
  icon: React.ReactNode;
  placeholder?: string;
};

export const SelectWithIcon = React.forwardRef<HTMLButtonElement, SelectWithIconProps>(
  ({ className, icon, placeholder, children, ...props }, ref) => (
    <button
      ref={ref}
      type="button"
      className={cn(
        "flex h-11 w-full items-center justify-between rounded-[10px] border border-white/80 bg-white/90 px-3.5 py-2 text-sm text-slate-800 shadow-[0_8px_16px_rgba(15,23,42,0.06)] transition focus:outline-none focus:ring-2 focus:ring-ring/45 focus:ring-offset-2 focus:border-blue-300 aria-invalid:border-destructive aria-invalid:focus:border-destructive aria-invalid:focus:ring-destructive/30",
        className
      )}
      {...props}
    >
      <span className="flex items-center gap-2 text-left">
        <span className="text-muted-foreground">{icon}</span>
        <span className="text-muted-foreground">{placeholder}</span>
        {children}
      </span>
      <ChevronDown className="h-4 w-4 text-muted-foreground" />
    </button>
  )
);

SelectWithIcon.displayName = "SelectWithIcon";
