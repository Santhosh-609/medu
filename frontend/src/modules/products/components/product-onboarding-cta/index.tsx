import { Button, Container, Text } from "@modules/common/components/ui"
import { useAsyncData } from "@/lib/use-async"
import { cookies as nextCookies } from "@/lib/data/cookies"

async function loadProductOnboardingCta() {
  const cookies = await nextCookies()

  const isOnboarding = cookies.get("_medusa_onboarding")?.value === "true"

  return { isOnboarding }
}

function ProductOnboardingCta() {
  const { data } = useAsyncData(() => loadProductOnboardingCta(), [])

  if (data === undefined) {
    return null
  }

  const { isOnboarding } = data

  if (!isOnboarding) {
    return null
  }

  return (
    <Container className="max-w-4xl h-full bg-ui-bg-subtle w-full p-8">
      <div className="flex flex-col gap-y-4 center">
        <Text className="text-ui-fg-base text-xl">
          Your demo product was successfully created! 🎉
        </Text>
        <Text className="text-ui-fg-subtle text-small-regular">
          You can now continue setting up your store in the admin.
        </Text>
        <a href="http://localhost:7001/a/orders?onboarding_step=create_order_nextjs">
          <Button className="w-full">Continue setup in admin</Button>
        </a>
      </div>
    </Container>
  )
}

export default ProductOnboardingCta
