
import { commerce } from "@/lib/api/client"
import { revalidateTag } from "@/lib/cache"
import medusaError from "@lib/util/medusa-error"
import { getAuthHeaders, getCacheOptions, getCacheTag } from "./cookies"
import { HttpTypes } from "@/types/domain"

export const listCartPaymentMethods = async (regionId: string) => {
  const headers = {
    ...(await getAuthHeaders()),
  }

  const next = {
    ...(await getCacheOptions("payment_providers")),
    revalidate: 60,
  }

  return commerce.client
    .fetch<HttpTypes.StorePaymentProviderListResponse>(
      `/store/payment-providers`,
      {
        method: "GET",
        query: { region_id: regionId },
        headers,
        next,
      }
    )
    .then(({ payment_providers }) =>
      payment_providers.sort((a, b) => {
        return a.id > b.id ? 1 : -1
      })
    )
    .catch(() => {
      return null
    })
}

export const updatePaymentSessionClientData = async (
  cart: HttpTypes.StoreCart,
  sessionId: string,
  clientData: Record<string, unknown>
) => {
  const collectionId = cart.payment_collection?.id

  if (!collectionId) {
    throw new Error("No payment collection found for cart")
  }

  const headers = {
    ...(await getAuthHeaders()),
  }

  return commerce.store.payment
    .updatePaymentSession(
      collectionId,
      sessionId,
      { client_data: clientData },
      {},
      headers
    )
    .then(async (resp) => {
      const cartCacheTag = await getCacheTag("carts")
      revalidateTag(cartCacheTag, { expire: 0 })
      return resp
    })
    .catch(medusaError)
}
