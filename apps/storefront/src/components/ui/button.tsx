import { cva, type VariantProps } from "class-variance-authority"
import { ButtonHTMLAttributes, forwardRef } from "react"

import { cn } from "@/lib/cn"

/**
 * The one button used everywhere in the storefront.
 * Variants are intentionally centralised here so pages never restyle buttons.
 */
export const buttonVariants = cva(
  "group/button inline-flex shrink-0 items-center justify-center gap-2 whitespace-nowrap font-body font-bold leading-none transition-all duration-150 outline-none select-none focus-visible:ring-2 focus-visible:ring-blue-hi focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 active:translate-y-px [&_svg]:pointer-events-none [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        primary:
          "bg-blue-key text-white shadow-[inset_0_1px_rgba(255,255,255,.25),inset_0_-2px_rgba(0,0,0,.25),0_5px_12px_-4px_rgba(5,76,180,.7)] hover:brightness-110",
        key: "key-button text-ink hover:brightness-[0.985]",
        dark: "bg-black-key text-white shadow-[inset_0_1px_rgba(255,255,255,.18),0_2px_4px_rgba(0,0,0,.4)] hover:brightness-125",
        outline:
          "border border-line bg-surface text-ink hover:border-blue hover:text-blue",
        soft: "bg-blue-tint text-blue hover:bg-blue/15",
        ghost: "text-ink-2 hover:bg-ink/5 hover:text-ink",
        link: "text-blue underline-offset-4 hover:underline",
        danger: "bg-danger text-white hover:brightness-110",
      },
      size: {
        xs: "h-7 px-3 text-[11px]",
        sm: "h-9 px-4 text-[13px]",
        md: "h-12 px-6 text-sm",
        lg: "h-14 px-8 text-base",
        xl: "h-16 px-9 text-lg",
        block: "h-12 w-full px-5 text-sm",
        icon: "size-10",
        "icon-sm": "size-8 [&_svg]:size-4",
        "icon-lg": "size-12 [&_svg]:size-5",
      },
      shape: {
        rounded: "rounded-field",
        pill: "rounded-circle",
        card: "rounded-card",
        square: "rounded-none",
      },
    },
    defaultVariants: {
      variant: "primary",
      size: "md",
      shape: "rounded",
    },
  }
)

export type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> &
  VariantProps<typeof buttonVariants>

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, shape, type = "button", ...props }, ref) => (
    <button
      ref={ref}
      type={type}
      className={cn(buttonVariants({ variant, size, shape }), className)}
      {...props}
    />
  )
)
Button.displayName = "Button"

export default Button
