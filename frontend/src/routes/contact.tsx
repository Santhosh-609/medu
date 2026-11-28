import { usePageMeta } from "@/lib/use-page-meta"
import { STORE_NAME } from "@lib/util/site"
import { PlaceholderNotice, PolicyPage } from "@modules/policies/templates"

export default function ContactPage() {
  usePageMeta({
    title: "Contact",
    description: `How to contact ${STORE_NAME}.`,
  })

  return (
    <PolicyPage title="Contact">
      <PlaceholderNotice />
      <p>
        Questions about an order, shipping or returns? Contact {STORE_NAME}{" "}
        customer service and include your order number.
      </p>
    </PolicyPage>
  )
}
