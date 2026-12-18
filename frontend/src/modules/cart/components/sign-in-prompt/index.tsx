import { buttonVariants } from "@/components/ui"
import { CART_COPY } from "@/lib/cart-page"
import LocalizedClientLink from "@modules/common/components/localized-client-link"

const SignInPrompt = () => {
  return (
    <div className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-field bg-blue-tint p-4">
      <div>
        <p className="font-display text-base font-bold text-ink">{CART_COPY.signInTitle}</p>
        <p className="mt-0.5 text-sm text-ink-2">{CART_COPY.signInText}</p>
      </div>
      <LocalizedClientLink
        href={CART_COPY.signInHref}
        className={buttonVariants({ variant: "key", size: "sm", shape: "pill" })}
        data-testid="sign-in-button"
      >
        {CART_COPY.signInCta}
      </LocalizedClientLink>
    </div>
  )
}

export default SignInPrompt
