import { cva, type VariantProps } from "class-variance-authority"
import { HTMLAttributes, forwardRef } from "react"

import { cn } from "@/lib/cn"

export const cardVariants = cva("flex flex-col", {
  variants: {
    variant: {
      surface: "rounded-card bg-surface shadow-float",
      float:
        "rounded-card bg-surface shadow-float transition-all duration-200 hover:-translate-y-0.5 hover:shadow-float-hover",
      panel:
        "rounded-panel border border-[#D7E2F6] bg-blue-panel p-5 shadow-panel sm:p-8",
      muted: "rounded-card bg-well",
      outline: "rounded-card border border-line bg-transparent",
      product:
        "group/card rounded-card bg-surface p-1.5 shadow-float transition-all duration-200 hover:-translate-y-0.5 hover:shadow-float-hover",
      dark: "rounded-card bg-ink text-surface",
      plain: "",
    },
  },
  defaultVariants: { variant: "surface" },
})

type CardProps = HTMLAttributes<HTMLDivElement> & VariantProps<typeof cardVariants>

export const Card = forwardRef<HTMLDivElement, CardProps>(
  ({ className, variant, ...props }, ref) => (
    <div ref={ref} className={cn(cardVariants({ variant }), className)} {...props} />
  )
)
Card.displayName = "Card"

export const CardMedia = forwardRef<HTMLDivElement, HTMLAttributes<HTMLDivElement>>(
  ({ className, ...props }, ref) => (
    <div
      ref={ref}
      data-slot="card-media"
      className={cn(
        "relative aspect-square w-full overflow-hidden rounded-media bg-[#f4f4f2]",
        className
      )}
      {...props}
    />
  )
)
CardMedia.displayName = "CardMedia"

export const CardHeader = forwardRef<HTMLDivElement, HTMLAttributes<HTMLDivElement>>(
  ({ className, ...props }, ref) => (
    <div
      ref={ref}
      data-slot="card-header"
      className={cn("flex flex-col gap-1.5", className)}
      {...props}
    />
  )
)
CardHeader.displayName = "CardHeader"

export const CardTitle = forwardRef<
  HTMLHeadingElement,
  HTMLAttributes<HTMLHeadingElement>
>(({ className, ...props }, ref) => (
  <h3
    ref={ref}
    data-slot="card-title"
    className={cn("font-display font-semibold tracking-tight text-ink", className)}
    {...props}
  />
))
CardTitle.displayName = "CardTitle"

export const CardContent = forwardRef<HTMLDivElement, HTMLAttributes<HTMLDivElement>>(
  ({ className, ...props }, ref) => (
    <div
      ref={ref}
      data-slot="card-content"
      className={cn("flex flex-1 flex-col p-3.5 sm:p-4", className)}
      {...props}
    />
  )
)
CardContent.displayName = "CardContent"

export const CardFooter = forwardRef<HTMLDivElement, HTMLAttributes<HTMLDivElement>>(
  ({ className, ...props }, ref) => (
    <div
      ref={ref}
      data-slot="card-footer"
      className={cn("mt-auto flex items-center justify-between gap-2", className)}
      {...props}
    />
  )
)
CardFooter.displayName = "CardFooter"

export default Card
