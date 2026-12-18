import { buttonVariants } from "@/components/ui"
import { CART_COPY } from "@/lib/cart-page"
import LocalizedClientLink from "@modules/common/components/localized-client-link"

const EmptyCartMessage = () => {
  return (
    <div
      className="rounded-panel bg-blue-panel p-10 text-center shadow-panel sm:p-16"
      data-testid="empty-cart-message"
    >
      <h1 className="font-display text-3xl font-semibold tracking-tight text-ink">
        {CART_COPY.emptyHeading}
      </h1>
      <p className="mx-auto mt-3 max-w-md text-sm leading-7 text-ink-2 sm:text-base">
        {CART_COPY.emptyMessage}
      </p>
      <LocalizedClientLink
        href={CART_COPY.emptyHref}
        className={buttonVariants({
          variant: "primary",
          size: "md",
          shape: "pill",
          className: "mt-6",
        })}
      >
        {CART_COPY.emptyCta}
      </LocalizedClientLink>
    </div>
  )
}

export default EmptyCartMessage
