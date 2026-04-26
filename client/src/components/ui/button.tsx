import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";

import { cn } from "./utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-md text-sm font-medium select-none touch-manipulation transition-all duration-150 active:scale-[0.98] cursor-pointer disabled:pointer-events-none disabled:opacity-50 disabled:cursor-not-allowed [&_svg]:pointer-events-none [&_svg:not([class*='size-'])]:size-4 shrink-0 [&_svg]:shrink-0 outline-none focus-visible:ring-2 focus-visible:ring-amber-500/55 focus-visible:ring-offset-2 focus-visible:ring-offset-background aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40 aria-invalid:border-destructive",
  {
    variants: {
      variant: {
        default:
          "bg-primary text-primary-foreground shadow-md shadow-amber-900/20 hover:brightness-110 hover:shadow-lg hover:shadow-amber-900/25 active:shadow-md dark:shadow-amber-950/25 dark:hover:shadow-amber-900/20",
        destructive:
          "bg-destructive text-destructive-foreground shadow-md shadow-red-900/20 hover:brightness-110 hover:shadow-lg active:shadow-md focus-visible:ring-destructive/30 dark:focus-visible:ring-destructive/50 dark:bg-destructive/80",
        outline:
          "border-2 border-border bg-background/90 text-foreground shadow-sm shadow-zinc-900/5 hover:-translate-y-px hover:bg-accent hover:text-accent-foreground hover:shadow-md dark:border-zinc-600 dark:bg-zinc-900/50 dark:hover:bg-zinc-800/80",
        secondary:
          "bg-secondary text-secondary-foreground shadow-sm hover:shadow-md hover:brightness-105 active:shadow-sm",
        ghost:
          "hover:bg-accent hover:text-accent-foreground active:bg-accent/80 dark:hover:bg-accent/50",
        link: "text-primary shadow-none underline-offset-4 hover:underline active:scale-100",
      },
      size: {
        default: "h-9 px-4 py-2 has-[>svg]:px-3",
        sm: "h-8 rounded-md gap-1.5 px-3 has-[>svg]:px-2.5",
        lg: "h-10 rounded-md px-6 has-[>svg]:px-4",
        icon: "size-9 rounded-md",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  },
);

function Button({
  className,
  variant,
  size,
  asChild = false,
  ...props
}: React.ComponentProps<"button"> &
  VariantProps<typeof buttonVariants> & {
    asChild?: boolean;
  }) {
  const Comp = asChild ? Slot : "button";

  return (
    <Comp
      data-slot="button"
      className={cn(buttonVariants({ variant, size, className }))}
      {...props}
    />
  );
}

export { Button, buttonVariants };
