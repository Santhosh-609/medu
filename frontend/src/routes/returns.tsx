import { useAsyncData } from "@/lib/use-async"
import { usePageMeta } from "@/lib/use-page-meta"
import { getStorePolicies } from "@lib/data/store-policies"
import { PoliciesUnavailable, PolicyPage } from "@modules/policies/templates"
import { useParams } from "next/navigation"

async function loadReturns(countryCode: string) {
  return await getStorePolicies(countryCode)
}

export default function ReturnsPage() {
  const { countryCode } = useParams<{ countryCode: string }>()
  const { data, loading } = useAsyncData(() => loadReturns(countryCode), [countryCode])

  usePageMeta({
    title: "Return policy",
    description: "How to return items and get a refund.",
  })

  if (loading || !data) return <div className="content-container py-20" />

  const { current } = data

  return (
    <PolicyPage title="Return policy">
      {current ? (
        <>
          <p>
            You can return items within {current.returnWindowDays} days of
            delivery. Items are returned by mail.
          </p>
          <p>
            {current.freeReturns
              ? "Return shipping is free."
              : "Return shipping costs are paid by the customer."}
          </p>
        </>
      ) : (
        <PoliciesUnavailable />
      )}
    </PolicyPage>
  )
}
