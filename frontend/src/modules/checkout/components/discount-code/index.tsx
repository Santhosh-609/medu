"use client"

import React from "react"
import { useFormStatus } from "react-dom"

import { XMark } from "@/components/icons"
import { Button } from "@/components/ui"
import { CART_COPY } from "@/lib/cart-page"
import { toastError, toastPromotionApplied, toastPromotionRemoved } from "@/lib/toast"
import { applyPromotions } from "@lib/data/cart"
import { convertToLocale } from "@lib/util/money"
import { HttpTypes } from "@/types/domain"
import { Badge } from "@modules/common/components/ui"
import ErrorMessage from "../error-message"

type DiscountCodeProps = {
  cart: HttpTypes.StoreCart
}

function ApplyButton() {
  const { pending } = useFormStatus()

  return (
    <Button
      type="submit"
      variant="primary"
      size="md"
      shape="pill"
      disabled={pending}
      data-testid="discount-apply-button"
      className="shrink-0"
    >
      {CART_COPY.promoApply}
    </Button>
  )
}

/**
 * Promotion code entry as a permanent bar (no collapse toggle), shared
 * by the cart summary and checkout summary.
 */
const DiscountCode: React.FC<DiscountCodeProps> = ({ cart }) => {
  const [errorMessage, setErrorMessage] = React.useState("")

  const { promotions = [] } = cart
  const removePromotionCode = async (code: string) => {
    const validPromotions = promotions.filter((promotion) => promotion.code !== code)

    try {
      await applyPromotions(validPromotions.filter((p) => p.code !== undefined).map((p) => p.code!))
      toastPromotionRemoved()
    } catch {
      toastError()
    }
  }

  const addPromotionCode = async (formData: FormData) => {
    setErrorMessage("")

    const code = formData.get("code")
    if (!code) {
      return
    }
    const input = document.getElementById("promotion-input") as HTMLInputElement
    const codes = promotions.filter((p) => p.code !== undefined).map((p) => p.code!)
    codes.push(code.toString())

    try {
      await applyPromotions(codes)
      toastPromotionApplied()
    } catch (e) {
      setErrorMessage(e instanceof Error ? e.message : String(e))
    }

    if (input) {
      input.value = ""
    }
  }

  return (
    <div className="flex w-full flex-col gap-3">
      <form action={(a) => addPromotionCode(a)} className="w-full">
        <label htmlFor="promotion-input" className="font-body text-sm font-semibold text-ink">
          {CART_COPY.promoLabel}
        </label>
        <div className="mt-2 flex w-full gap-2">
          <input
            id="promotion-input"
            name="code"
            type="text"
            autoComplete="off"
            placeholder={CART_COPY.promoPlaceholder}
            data-testid="discount-input"
            className="h-11 min-w-0 flex-1 rounded-field border border-line bg-well px-4 text-sm text-ink shadow-sink outline-none transition-colors placeholder:text-slate focus:border-blue"
          />
          <ApplyButton />
        </div>
        <ErrorMessage error={errorMessage} data-testid="discount-error-message" />
      </form>

      {promotions.length > 0 && (
        <div className="w-full">
          <p className="mb-2 text-sm font-semibold text-ink">{CART_COPY.promoAppliedHeading}</p>
          <ul className="flex flex-col gap-2">
            {promotions.map((promotion) => {
              const value =
                promotion.application_method?.value !== undefined &&
                promotion.application_method.currency_code !== undefined
                  ? promotion.application_method.type === "percentage"
                    ? `${promotion.application_method.value}%`
                    : convertToLocale({
                        amount: +promotion.application_method.value,
                        currency_code: promotion.application_method.currency_code,
                      })
                  : null

              return (
                <li
                  key={promotion.id}
                  className="flex items-center justify-between gap-2"
                  data-testid="discount-row"
                >
                  <span
                    className="flex min-w-0 items-center gap-2 text-sm text-ink-2"
                    data-testid="discount-code"
                  >
                    <Badge color={promotion.is_automatic ? "green" : "grey"}>
                      {promotion.code}
                    </Badge>
                    {value && <span>({value})</span>}
                  </span>
                  {!promotion.is_automatic && promotion.code && (
                    <Button
                      variant="ghost"
                      size="icon-sm"
                      shape="pill"
                      aria-label={CART_COPY.remove}
                      onClick={() => removePromotionCode(promotion.code!)}
                      data-testid="remove-discount-button"
                      className="shrink-0 text-danger hover:bg-danger/10"
                    >
                      <XMark className="size-4" />
                    </Button>
                  )}
                </li>
              )
            })}
          </ul>
        </div>
      )}
    </div>
  )
}

export default DiscountCode
