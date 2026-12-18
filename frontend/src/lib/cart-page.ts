/** All cart page copy and links in one place. */
export const CART_COPY = {
  metaTitle: "Cart",
  metaDescription: "View your cart",
  title: "Your bag",
  itemsHeading: "Items",
  summaryTitle: "Summary",
  checkoutCta: "Go to checkout",
  promoLabel: "Promotion code",
  promoPlaceholder: "Enter code",
  promoApply: "Apply",
  promoAppliedHeading: "Promotion(s) applied:",
  decrease: "Decrease quantity",
  increase: "Increase quantity",
  remove: "Remove",
  emptyHeading: "Your cart is empty",
  emptyMessage:
    "You don't have anything in your cart yet. Let's change that — browse the shop and find something your tank will love.",
  emptyCta: "Explore products",
  emptyHref: "/shop",
  signInTitle: "Already have an account?",
  signInText: "Sign in for a better experience.",
  signInCta: "Sign in",
  /** Sign-in that returns to the cart afterwards. */
  signInHref: "/account?next=%2Fcart",
} as const

/** Short count label for the cart heading pill. */
export const cartItemCountLabel = (count: number) => `${count} ${count === 1 ? "item" : "items"}`

/** Compact quantity notation shown next to the unit price (×2, ×3…). */
export const formatCartQuantity = (quantity: number) => `× ${quantity}`
