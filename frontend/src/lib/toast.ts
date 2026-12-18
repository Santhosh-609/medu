import { toast } from "sonner"

/** All toast copy in one place. */
export const TOASTER_COPY = {
  addedToCart: "Added to cart",
  cartUpdated: "Cart updated",
  removedFromCart: "Removed from cart",
  addedToWishlist: "Added to wishlist",
  removedFromWishlist: "Removed from wishlist",
  welcomeBack: "Welcome back",
  signedOut: "Signed out",
  addressSaved: "Address saved to your account",
  promotionApplied: "Promotion applied",
  promotionRemoved: "Promotion removed",
  errorGeneric: "Couldn't complete that. Please try again.",
} as const

/**
 * Shared Sonner theme, driven by the design tokens so toasts match
 * every surface on the site.
 */
export const TOASTER_OPTIONS = {
  style: {
    background: "rgb(var(--vl-card))",
    color: "rgb(var(--vl-ink))",
    border: "1px solid rgb(var(--vl-line))",
    boxShadow: "var(--vl-float-hover)",
  },
} as const

export const toastAddedToCart = () => toast.success(TOASTER_COPY.addedToCart)

export const toastCartUpdated = () => toast.success(TOASTER_COPY.cartUpdated)

export const toastRemovedFromCart = () => toast.success(TOASTER_COPY.removedFromCart)

export const toastAddedToWishlist = (title?: string) =>
  toast.success(title ? `${title} added to wishlist` : TOASTER_COPY.addedToWishlist)

export const toastRemovedFromWishlist = (title?: string) =>
  toast.success(title ? `${title} removed from wishlist` : TOASTER_COPY.removedFromWishlist)

export const toastAddressSaved = () => toast.success(TOASTER_COPY.addressSaved)

export const toastWelcomeBack = () => toast.success(TOASTER_COPY.welcomeBack)

export const toastSignedOut = () => toast.success(TOASTER_COPY.signedOut)

export const toastPromotionApplied = () => toast.success(TOASTER_COPY.promotionApplied)

export const toastPromotionRemoved = () => toast.success(TOASTER_COPY.promotionRemoved)

export const toastError = (message: string = TOASTER_COPY.errorGeneric) => toast.error(message)
