import * as React from "react"

import { cn } from "@/lib/utils"

function Textarea({ className, ...props }: React.ComponentProps<"textarea">) {
  return (
    <textarea
      data-slot="textarea"
      className={cn(
        "flex field-sizing-content min-h-16 w-full border bg-transparent px-3 py-2 text-base transition-[color,border-color,box-shadow] duration-200 outline-none placeholder:text-muted-foreground disabled:cursor-not-allowed disabled:opacity-50",
        "border-transparent border-b-input rounded-none border-b-2",
        "hover:border-b-[var(--mm-field-hover-border)]",
        "focus-visible:border-b-ring focus-visible:ring-0 focus-visible:outline-none",
        "dark:bg-input/30 dark:rounded-md dark:border-input dark:shadow-xs dark:hover:border-[var(--mm-field-hover-border)] dark:focus-visible:border-ring dark:focus-visible:ring-[3px] dark:focus-visible:ring-ring/50",
        "aria-invalid:border-destructive aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40",
        className
      )}
      {...props}
    />
  )
}

export { Textarea }
