/** All wishlist page/card copy in one place. */
export const WISHLIST_COPY = {
  metaDescription: "Products you saved on your wishlist.",
  title: "Wishlist",
  emptyMessage: "Your wishlist is empty. Save the pieces you love and find them here.",
  emptyCta: "Browse the shop",
  emptyHref: "/shop",
  moveToCart: "Move to cart",
  movingToCart: "Moving…",
} as const

/** Accessible label for a card's remove button. */
export const wishlistRemoveLabel = (title: string) => `Remove ${title} from wishlist`
