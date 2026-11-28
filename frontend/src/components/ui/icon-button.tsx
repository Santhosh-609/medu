import { forwardRef } from "react"

import { Button, type ButtonProps } from "@/components/ui/button"
import { cn } from "@/lib/cn"

/** Circular icon control used in the header, cards and galleries. */
export const IconButton = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = "key", size = "icon", ...props }, ref) => (
    <Button
      ref={ref}
      variant={variant}
      size={size}
      shape="pill"
      className={cn("border border-line/70", className)}
      {...props}
    />
  )
)
IconButton.displayName = "IconButton"

export default IconButton
