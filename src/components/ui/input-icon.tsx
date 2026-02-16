import * as React from "react";
import { cn } from "@/lib/utils";

type InputIconProps = React.ComponentProps<"input"> & {
  icon: React.ReactNode;
  iconClassName?: string;
};

const InputWithIcon = React.forwardRef<HTMLInputElement, InputIconProps>(
  ({ className, icon, iconClassName, ...props }, ref) => {
    return (
      <div className="relative">
        <span
          className={cn(
            "pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground",
            iconClassName
          )}
        >
          {icon}
        </span>
        <input
          ref={ref}
          className={cn(
            "flex h-11 w-full rounded-[10px] border border-white/80 bg-white/90 py-2 pl-10 pr-3 text-sm text-slate-800 shadow-[0_8px_16px_rgba(15,23,42,0.06)] ring-offset-background transition placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/45 focus-visible:ring-offset-2 focus-visible:border-blue-300 aria-invalid:border-destructive aria-invalid:focus-visible:border-destructive aria-invalid:focus-visible:ring-destructive/30 invalid:border-destructive invalid:focus-visible:border-destructive invalid:focus-visible:ring-destructive/30 disabled:cursor-not-allowed disabled:opacity-50",
            className
          )}
          {...props}
        />
      </div>
    );
  }
);

InputWithIcon.displayName = "InputWithIcon";

export { InputWithIcon };
