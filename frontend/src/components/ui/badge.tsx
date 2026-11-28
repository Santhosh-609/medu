import { cva, type VariantProps } from "class-variance-authority"
import { HTMLAttributes, forwardRef } from "react"

import { cn } from "@/lib/cn"

export const badgeVariants = cva(
  "inline-flex items-center gap-1 rounded-circle font-body font-extrabold uppercase leading-none tracking-[0.12em]",
  {
    variants: {
      variant: {
        neutral: "bg-well text-ink-2",
        blue: "bg-blue-tint text-blue",
        green: "bg-[#EAF6EF] text-success",
        amber: "bg-[#FFF4E0] text-[#8a5a00]",
        red: "bg-[#DA3F3F] text-white",
        dark: "bg-ink text-surface",
        outline: "border border-line bg-surface text-ink-2",
      },
      size: {
        xs: "px-2 py-1 text-[9px]",
        sm: "px-2.5 py-1.5 text-[10px]",
        md: "px-3 py-2 text-xs",
      },
    },
    defaultVariants: { variant: "neutral", size: "sm" },
  }
)

export type BadgeProps = HTMLAttributes<HTMLSpanElement> &
  VariantProps<typeof badgeVariants>

export const Badge = forwardRef<HTMLSpanElement, BadgeProps>(
  ({ className, variant, size, ...props }, ref) => (
    <span
      ref={ref}
      className={cn(badgeVariants({ variant, size }), className)}
      {...props}
    />
  )
)
Badge.displayName = "Badge"

export default Badge
