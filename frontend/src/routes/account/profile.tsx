import { ACCOUNT_COPY } from "@/lib/account"
import ProfilePhone from "@modules/account//components/profile-phone"
import ProfileBillingAddress from "@modules/account/components/profile-billing-address"
import ProfileEmail from "@modules/account/components/profile-email"
import ProfileName from "@modules/account/components/profile-name"
import { notFound } from "@/lib/router"
import { listRegions } from "@lib/data/regions"
import { useAsyncData } from "@/lib/use-async"
import { usePageMeta } from "@/lib/use-page-meta"
import { useAccountCustomer } from "./layout"
import Login from "./login"

type ProfileData = {
  regions: Awaited<ReturnType<typeof listRegions>>
}

async function loadProfile(): Promise<ProfileData> {
  const regions = await listRegions()

  return { regions }
}

export default function Profile() {
  const customer = useAccountCustomer()
  const { data, loading } = useAsyncData(() => loadProfile(), [])

  usePageMeta({
    title: "Profile",
    description: "View and edit your Scaper Choice profile.",
  })

  if (!customer) return <Login />
  if (loading || !data) return <div className="content-container py-20" />

  const { regions } = data

  if (!regions) return notFound()

  return (
    <div className="w-full" data-testid="profile-page-wrapper">
      <div className="mb-8 flex flex-col gap-y-3">
        <h1 className="font-display text-3xl font-semibold tracking-tight text-ink">
          {ACCOUNT_COPY.profile}
        </h1>
        <p className="max-w-xl text-sm leading-7 text-ink-2 sm:text-base">
          {ACCOUNT_COPY.profileIntro}
        </p>
      </div>
      <div className="flex flex-col gap-y-8 w-full">
        <ProfileName customer={customer} />
        <Divider />
        <ProfileEmail customer={customer} />
        <Divider />
        <ProfilePhone customer={customer} />
        <Divider />
        {/* <ProfilePassword customer={customer} />
        <Divider /> */}
        <ProfileBillingAddress customer={customer} regions={regions} />
      </div>
    </div>
  )
}

const Divider = () => {
  return <div className="h-px w-full bg-line" />
}
