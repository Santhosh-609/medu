import ItemsTemplate from "./items"
import Summary from "./summary"
import EmptyCartMessage from "../components/empty-cart-message"
import SignInPrompt from "../components/sign-in-prompt"
import { CART_COPY, cartItemCountLabel } from "@/lib/cart-page"
import { HttpTypes } from "@/types/domain"

const CartTemplate = ({
  cart,
  customer,
}: {
  cart: HttpTypes.StoreCart | null
  customer: HttpTypes.StoreCustomer | null
}) => {
  const lineCount = cart?.items?.length ?? 0

  return (
    <div className="py-12 sm:py-16">
      <div className="content-container" data-testid="cart-container">
        <h1 className="section-title mb-8 flex flex-wrap items-center gap-3">
          {CART_COPY.title}
          {lineCount > 0 && (
            <span className="rounded-circle bg-blue-tint px-3 py-1 text-sm font-bold text-blue">
              {cartItemCountLabel(lineCount)}
            </span>
          )}
        </h1>
        {cart?.items?.length ? (
          <div className="grid grid-cols-1 gap-6 small:grid-cols-[1fr_360px] small:gap-x-12">
            <div className="flex flex-col rounded-card bg-surface p-5 shadow-float sm:p-8">
              {!customer && <SignInPrompt />}
              <ItemsTemplate cart={cart} />
            </div>
            <div className="relative">
              <div className="flex flex-col gap-y-8 sticky top-24">
                {cart && cart.region && (
                  <>
                    <div className="rounded-card bg-surface p-6 shadow-float">
                      <Summary cart={cart} />
                    </div>
                  </>
                )}
              </div>
            </div>
          </div>
        ) : (
          <div>
            <EmptyCartMessage />
          </div>
        )}
      </div>
    </div>
  )
}

export default CartTemplate
