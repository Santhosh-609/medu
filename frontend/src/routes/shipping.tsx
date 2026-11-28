import { useAsyncData } from "@/lib/use-async"
import { usePageMeta } from "@/lib/use-page-meta"
import { getStorePolicies } from "@lib/data/store-policies"
import {
  PoliciesUnavailable,
  PolicyPage,
  ShippingSummary,
} from "@modules/policies/templates"
import { useParams } from "next/navigation"

async function loadShipping(countryCode: string) {
  return await getStorePolicies(countryCode)
}

export default function ShippingPage() {
  const { countryCode } = useParams<{ countryCode: string }>()
  const { data, loading } = useAsyncData(() => loadShipping(countryCode), [countryCode])

  usePageMeta({
    title: "Shipping information",
    description: "Shipping rates and delivery times.",
  })

  if (loading || !data) return <div className="content-container py-20" />

  const { current, currencyCode } = data

  return (
    <PolicyPage title="Shipping information">
      {current ? (
        <>
          <p>
            Orders to {countryCode.toUpperCase()} ship with the following rates
            and delivery times.
          </p>
          <ShippingSummary policies={current} currencyCode={currencyCode} />
          <p className="text-ui-fg-subtle">
            Available shipping methods and final costs are shown at checkout.
          </p>
        </>
      ) : (
        <PoliciesUnavailable />
      )}
    </PolicyPage>
  )
}
