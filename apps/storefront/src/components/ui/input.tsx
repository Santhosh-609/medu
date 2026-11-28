import { cva, type VariantProps } from "class-variance-authority"
import { InputHTMLAttributes, forwardRef } from "react"

import { cn } from "@/lib/cn"

export const inputVariants = cva(
  "w-full font-body text-ink outline-none transition-colors placeholder:text-slate/70 focus:border-blue disabled:opacity-60",
  {
    variants: {
      variant: {
        well: "rounded-circle border-0 bg-well px-5 py-3 shadow-sink",
        outline: "rounded-field border border-line bg-surface px-4 py-3",
        ghost: "border-0 bg-transparent px-0 py-2",
        search: "rounded-circle border border-line bg-well px-5 py-3 shadow-sink",
      },
      size: {
        sm: "text-[13px]",
        md: "text-sm",
        lg: "text-base",
      },
    },
    defaultVariants: { variant: "well", size: "md" },
  }
)

export type InputProps = InputHTMLAttributes<HTMLInputElement> &
  VariantProps<typeof inputVariants>

export const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ className, variant, size, ...props }, ref) => (
    <input
      ref={ref}
      className={cn(inputVariants({ variant, size }), className)}
      {...props}
    />
  )
)
Input.displayName = "Input"

export default Input
