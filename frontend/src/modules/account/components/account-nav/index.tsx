"use client"

import { ArrowRightOnRectangle } from "@/components/icons"
import { cn } from "@/lib/cn"
import { ACCOUNT_COPY } from "@/lib/account"
import { useParams, usePathname } from "@/lib/router"

import { signout } from "@lib/data/customer"
import { HttpTypes } from "@/types/domain"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import ChevronDown from "@modules/common/icons/chevron-down"
import MapPin from "@modules/common/icons/map-pin"
import Package from "@modules/common/icons/package"
import User from "@modules/common/icons/user"

/** Path without any legacy country-code prefix segment. */
function normalizePath(pathname: string, countryCode: string) {
  const segments = pathname.split("/").filter(Boolean)
  if (segments[0] === countryCode) segments.shift()
  return `/${segments.join("/")}`
}

const AccountNav = ({ customer }: { customer: HttpTypes.StoreCustomer | null }) => {
  const route = usePathname()
  const { countryCode } = useParams() as { countryCode: string }
  const path = normalizePath(route, countryCode)
  const isOverview = path === "/account"

  const handleLogout = async () => {
    await signout(countryCode)
  }

  const mobileLinks = [
    { label: ACCOUNT_COPY.profile, href: "/account/profile", icon: User, testId: "profile-link" },
    {
      label: ACCOUNT_COPY.addresses,
      href: "/account/addresses",
      icon: MapPin,
      testId: "addresses-link",
    },
    { label: ACCOUNT_COPY.orders, href: "/account/orders", icon: Package, testId: "orders-link" },
  ] as const

  return (
    <div>
      <div className="small:hidden" data-testid="mobile-account-nav">
        {!isOverview ? (
          <LocalizedClientLink
            href="/account"
            className="flex items-center gap-x-2 py-2 text-sm font-semibold text-ink-2"
            data-testid="account-main-link"
          >
            <>
              <ChevronDown className="transform rotate-90" />
              <span>{ACCOUNT_COPY.navTitle}</span>
            </>
          </LocalizedClientLink>
        ) : (
          <>
            <div className="mb-4 px-1 font-display text-2xl font-semibold tracking-tight text-ink">
              {ACCOUNT_COPY.hello} {customer?.first_name}
            </div>
            <div className="rounded-card bg-surface shadow-float">
              <ul className="divide-y divide-line">
                {mobileLinks.map((link) => {
                  const Icon = link.icon
                  return (
                    <li key={link.href}>
                      <LocalizedClientLink
                        href={link.href}
                        className="flex items-center justify-between px-5 py-4 text-sm font-semibold text-ink"
                        data-testid={link.testId}
                      >
                        <>
                          <span className="flex items-center gap-x-3 text-blue">
                            <Icon size={20} />
                            <span className="text-ink">{link.label}</span>
                          </span>
                          <ChevronDown className="transform -rotate-90 text-slate" />
                        </>
                      </LocalizedClientLink>
                    </li>
                  )
                })}
                <li>
                  <button
                    type="button"
                    className="flex w-full items-center justify-between px-5 py-4 text-sm font-semibold text-danger"
                    onClick={handleLogout}
                    data-testid="logout-button"
                  >
                    <span className="flex items-center gap-x-3">
                      <ArrowRightOnRectangle className="size-5" />
                      <span>{ACCOUNT_COPY.logOut}</span>
                    </span>
                    <ChevronDown className="transform -rotate-90 text-slate" />
                  </button>
                </li>
              </ul>
            </div>
          </>
        )}
      </div>

      <div className="hidden small:block" data-testid="account-nav">
        <div className="rounded-card bg-surface p-5 shadow-float">
          <h3 className="font-display text-base font-bold tracking-tight text-ink">
            {ACCOUNT_COPY.navTitle}
          </h3>
          <ul className="mt-4 flex flex-col gap-1">
            <li>
              <AccountNavLink href="/account" route={path} data-testid="overview-link">
                {ACCOUNT_COPY.overview}
              </AccountNavLink>
            </li>
            <li>
              <AccountNavLink href="/account/profile" route={path} data-testid="profile-link">
                {ACCOUNT_COPY.profile}
              </AccountNavLink>
            </li>
            <li>
              <AccountNavLink href="/account/addresses" route={path} data-testid="addresses-link">
                {ACCOUNT_COPY.addresses}
              </AccountNavLink>
            </li>
            <li>
              <AccountNavLink href="/account/orders" route={path} data-testid="orders-link">
                {ACCOUNT_COPY.orders}
              </AccountNavLink>
            </li>
            <li className="mt-2 border-t border-line pt-3">
              <button
                type="button"
                onClick={handleLogout}
                data-testid="logout-button"
                className="flex w-full items-center gap-2 rounded-field px-3 py-2.5 text-left text-sm font-semibold text-danger transition-colors hover:bg-well"
              >
                <ArrowRightOnRectangle className="size-[18px]" aria-hidden />
                {ACCOUNT_COPY.logOut}
              </button>
            </li>
          </ul>
        </div>
      </div>
    </div>
  )
}

type AccountNavLinkProps = {
  href: string
  route: string
  children: React.ReactNode
  "data-testid"?: string
}

const AccountNavLink = ({
  href,
  route,
  children,
  "data-testid": dataTestId,
}: AccountNavLinkProps) => {
  const active = route === href || (href !== "/account" && route.startsWith(`${href}/`))
  return (
    <LocalizedClientLink
      href={href}
      className={cn(
        "block rounded-field px-3 py-2.5 text-sm font-semibold text-ink-2 transition-colors hover:bg-well hover:text-ink",
        active && "bg-blue-tint text-blue hover:bg-blue-tint hover:text-blue",
      )}
      data-testid={dataTestId}
    >
      {children}
    </LocalizedClientLink>
  )
}

export default AccountNav
