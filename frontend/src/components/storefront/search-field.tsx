"use client"

import { Search } from "lucide-react"
import { forwardRef } from "react"

import { cn } from "@/lib/cn"
import { SEARCH_COPY } from "@/lib/product-search"

/**
 * The storefront search input. The header sheet and /shop use the same field,
 * so styling and behaviour stay in one place.
 */
const SearchField = forwardRef<
  HTMLInputElement,
  {
    value: string
    onChange: (value: string) => void
    placeholder?: string
    className?: string
    size?: "default" | "compact"
    autoFocus?: boolean
    testId?: string
  }
>(function SearchField(
  { value, onChange, placeholder, className, size = "default", autoFocus, testId },
  ref
) {
  const compact = size === "compact"

  return (
    <div className={cn("relative", className)}>
      <span
        className={cn(
          "pointer-events-none absolute top-1/2 -translate-y-1/2 text-slate",
          compact ? "left-4" : "left-5"
        )}
        aria-hidden
      >
        <Search className={compact ? "size-4" : "size-5"} />
      </span>
      <input
        ref={ref}
        type="search"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder ?? SEARCH_COPY.placeholder}
        aria-label={SEARCH_COPY.label}
        autoFocus={autoFocus}
        className={compact ? "search-input-compact" : "search-input"}
        data-testid={testId}
      />
    </div>
  )
})

export default SearchField
