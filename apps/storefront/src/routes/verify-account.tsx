import { usePageMeta } from "@/lib/use-page-meta"
import VerifyAccount from "@modules/account/components/verify-account"
import { Suspense } from "react"

export default function VerifyAccountPage() {
  usePageMeta({
    title: "Verify your email",
    description: "Verify your email address to complete your registration.",
  })

  return (
    <div className="w-full flex justify-center px-8 py-12">
      <Suspense
        fallback={
          <p className="text-base-regular text-ui-fg-base">
            Verifying your email...
          </p>
        }
      >
        <VerifyAccount />
      </Suspense>
    </div>
  )
}
