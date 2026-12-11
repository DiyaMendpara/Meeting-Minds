import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"
import { Slot } from "radix-ui"

import { cn } from "@/lib/utils"

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-md text-sm font-medium shadow-[0_8px_20px_rgba(16,35,63,0.06)] hover:shadow-[0_16px_28px_rgba(16,35,63,0.12)] disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg:not([class*='size-'])]:size-4 shrink-0 [&_svg]:shrink-0 outline-none aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40 aria-invalid:border-destructive",
  {
    variants: {
      variant: {
        default: "bg-[linear-gradient(135deg,var(--mm-button-bg),var(--mm-button-bg-hover))] text-[var(--mm-button-text)] hover:brightness-[1.03]",
        destructive:
          "bg-destructive text-destructive-foreground hover:bg-destructive/90",
      outline:
          "border border-[var(--mm-button-outline-border)] bg-[var(--mm-button-outline-bg)] text-[var(--mm-button-outline-text)] dark:text-white hover:bg-[#1e3a5f] hover:text-white hover:border-[#1e3a5f]",

        secondary:
          "bg-[var(--mm-button-secondary-bg)] text-[var(--mm-button-secondary-text)] hover:bg-[#1e3a5f] hover:text-white",
        ghost: "text-[var(--mm-button-ghost-text)] shadow-none hover:bg-[#1e3a5f] hover:text-white",
        link: "text-[var(--mm-button-link-text)] no-underline hover:bg-[var(--mm-button-ghost-bg-hover)]",
      },

      size: {
        default: "h-10 px-5 py-2.5 has-[>svg]:px-3.5",
        xs: "h-8 gap-1.5 px-3 text-xs has-[>svg]:px-2.5 [&_svg:not([class*='size-'])]:size-3",
        sm: "h-9 gap-1.5 px-4 has-[>svg]:px-3",
        lg: "h-12 px-8 has-[>svg]:px-5 text-lg",
        icon: "size-10",
        "icon-xs": "size-8 [&_svg:not([class*='size-'])]:size-4",
        "icon-sm": "size-9",
        "icon-lg": "size-11",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
)

function Button({
  className,
  variant = "default",
  size = "default",
  asChild = false,
  ...props
}: React.ComponentProps<"button"> &
  VariantProps<typeof buttonVariants> & {
    asChild?: boolean
  }) {
  const Comp = asChild ? Slot.Root : "button"

  return (
    <Comp
      data-slot="button"
      data-variant={variant}
      data-size={size}
      className={cn(buttonVariants({ variant, size, className }))}
      {...props}
    />
  )
}

export { Button, buttonVariants }

