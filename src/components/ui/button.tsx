import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-[10px] text-sm font-semibold tracking-[0.01em] transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/45 focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-60 ring-offset-background shadow-sm",
  {
    variants: {
      variant: {
        default:
          "bg-gradient-to-r from-blue-600 via-blue-500 to-cyan-500 text-white shadow-[0_12px_24px_rgba(30,64,175,0.32)] ring-1 ring-blue-400/40 hover:-translate-y-0.5 hover:shadow-[0_16px_30px_rgba(30,64,175,0.38)]",
        secondary:
          "bg-gradient-to-r from-slate-800 to-slate-700 text-white shadow-[0_10px_20px_rgba(15,23,42,0.2)] hover:-translate-y-0.5 hover:shadow-[0_14px_24px_rgba(15,23,42,0.24)]",
        outline:
          "border border-white/80 bg-white/85 text-slate-700 shadow-[0_8px_16px_rgba(15,23,42,0.06)] hover:border-blue-200 hover:bg-white hover:text-blue-700",
        ghost: "text-slate-700 hover:bg-blue-50 hover:text-blue-700",
        destructive: "bg-destructive text-destructive-foreground hover:bg-destructive/90",
        link: "text-primary underline-offset-4 hover:underline"
      },
      size: {
        default: "h-11 px-4 py-2",
        sm: "h-9 rounded-[10px] px-3",
        lg: "h-12 rounded-[10px] px-8",
        icon: "h-11 w-11"
      }
    },
    defaultVariants: {
      variant: "default",
      size: "default"
    }
  }
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean;
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : "button";
    return (
      <Comp
        className={cn(buttonVariants({ variant, size, className }))}
        ref={ref}
        {...props}
      />
    );
  }
);
Button.displayName = "Button";

export { Button, buttonVariants };
