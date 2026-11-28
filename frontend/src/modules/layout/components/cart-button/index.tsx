import { useAsyncData } from "@/lib/use-async"
import { retrieveCart } from "@lib/data/cart"
import CartDropdown from "../cart-dropdown"

async function loadCartButton() {
  const cart = await retrieveCart().catch(() => null)

  return { cart }
}

export default function CartButton() {
  const { data } = useAsyncData(() => loadCartButton(), [])

  if (data === undefined) {
    return null
  }

  const { cart } = data

  return <CartDropdown cart={cart} />
}
