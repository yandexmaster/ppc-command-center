import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";

import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2",
  {
    variants: {
      variant: {
        default: "border-transparent bg-primary text-primary-foreground hover:bg-primary/80",
        secondary: "border-transparent bg-secondary text-secondary-foreground hover:bg-secondary/80",
        destructive: "border-transparent bg-destructive text-destructive-foreground hover:bg-destructive/80",
        outline: "text-foreground",
        success: "border-transparent bg-success/20 text-success",
        warning: "border-transparent bg-warning/20 text-warning",
        urgent: "border-transparent bg-destructive/20 text-destructive",
        ok: "border-transparent bg-success/20 text-success",
        control: "border-transparent bg-warning/20 text-warning",
        yandex: "border-transparent bg-[#FC3F1D]/20 text-[#FC3F1D]",
        google: "border-transparent bg-[#4285F4]/20 text-[#4285F4]",
        vk: "border-transparent bg-[#0077FF]/20 text-[#0077FF]",
        telegram: "border-transparent bg-[#26A5E4]/20 text-[#26A5E4]",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  },
);

export interface BadgeProps extends React.HTMLAttributes<HTMLDivElement>, VariantProps<typeof badgeVariants> {}

function Badge({ className, variant, ...props }: BadgeProps) {
  return <div className={cn(badgeVariants({ variant }), className)} {...props} />;
}

export { Badge, badgeVariants };
