import { isVariantInStock } from "@lib/util/inventory"
import type { HttpTypes } from "@/types/domain"

/** All wishlist page/card copy in one place. */
export const WISHLIST_COPY = {
  metaDescription: "Products you saved on your wishlist.",
  title: "Wishlist",
  emptyMessage: "Your wishlist is empty. Save the pieces you love and find them here.",
  emptyCta: "Browse the shop",
  emptyHref: "/shop",
} as const

/** Accessible label for a card's remove button. */
export const wishlistRemoveLabel = (title: string) => `Remove ${title} from wishlist`

/**
 * The variant a wishlist card acts on: the first in stock, mirroring
 * the product card's add-to-cart selection.
 */
export function wishlistVariant(
  product?: HttpTypes.StoreProduct | null,
): HttpTypes.StoreProductVariant | undefined {
  if (!product?.variants?.length) return undefined
  return product.variants.find(isVariantInStock) ?? product.variants[0]
}
