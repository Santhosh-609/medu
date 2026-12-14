import { cn } from "@/lib/cn"

/** All product-card copy and badge states in one place. */
export const PRODUCT_CARD_COPY = {
  add: "Add",
  adding: "Adding",
  added: "Added",
  inStock: "In stock",
  outOfStock: "Out of stock",
  decrease: "Decrease quantity",
  increase: "Increase quantity",
} as const

/** Safety cap for the inline quantity stepper. */
export const PRODUCT_CARD_MAX_QUANTITY = 10

export function productStockClass(inStock: boolean) {
  return cn(
    "inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap font-body text-[11px] font-semibold",
    inStock ? "text-success" : "text-danger"
  )
}

export function productStockDotClass(inStock: boolean) {
  return cn("size-1.5 shrink-0 rounded-circle", inStock ? "bg-success" : "bg-danger")
}

/** Bottom row: the stock label never shrinks; controls get the spare space. */
export function productCardActionsClass() {
  return cn(
    "mt-3 flex items-center justify-between gap-1.5 border-t border-line pt-3 sm:gap-2"
  )
}

export function productCartButtonClass() {
  return cn("h-8 px-2.5 text-[11px] sm:h-9 sm:px-4 sm:text-xs")
}

export function productStepperClass() {
  return cn(
    "flex shrink-0 animate-quantity-in items-center gap-0.5 rounded-circle border border-line bg-well p-0.5 shadow-sink"
  )
}

export function productStepperButtonClass() {
  return cn(
    "size-7 text-ink-2 hover:text-blue sm:size-8 [&_svg]:size-3.5 sm:[&_svg]:size-4"
  )
}

export function productStepperQuantityClass() {
  return cn("w-5 text-center font-body text-xs font-bold text-ink sm:w-6 sm:text-sm")
}
