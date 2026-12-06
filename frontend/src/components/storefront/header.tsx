"use client"

import { Heart, Menu, ShoppingBag, UserRound, X } from "lucide-react"
import { HttpTypes } from "@/types/domain"
import { usePathname } from "@/lib/router"
import { useEffect, useState } from "react"

import SearchMenu from "@/components/storefront/search-menu"
import { IconButton, buttonVariants } from "@/components/ui"
import { cn } from "@/lib/cn"
import { useWishlist } from "@/context/use-wishlist"
import LocalizedClientLink from "@modules/common/components/localized-client-link"

const NAV = [
  { href: "/", label: "Home" },
  { href: "/shop", label: "Shop" },
  { href: "/about", label: "About" },
  { href: "/contact", label: "Contact" },
] as const

function Logo({ overlay }: { overlay: boolean }) {
  return (
    <picture className="flex shrink-0 items-center" aria-label="Scaper Choice">
      <img
        src={
          overlay
            ? "/logo/scaper-choice-black.svg"
            : "/logo/scaper-choice-white.svg"
        }
        alt="Scaper Choice"
        className="h-6 w-auto max-w-[170px] object-contain sm:h-7 sm:max-w-[190px]"
      />
    </picture>
  )
}

export default function Header({
  cartCount,
  products,
  forceSolid = false,
}: {
  cartCount: number
  products: HttpTypes.StoreProduct[]
  forceSolid?: boolean
}) {
  const pathname = usePathname()
  const { count: wishlistCount } = useWishlist()
  const [scrolled, setScrolled] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)

  // Only the home page starts with a full-bleed image behind the header;
  // everywhere else the header stays solid so its contents remain legible.
  const overlay = pathname === "/" && !scrolled && !forceSolid

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8)
    onScroll()
    window.addEventListener("scroll", onScroll, { passive: true })
    return () => window.removeEventListener("scroll", onScroll)
  }, [pathname])

  useEffect(() => {
    setMenuOpen(false)
  }, [pathname])

  const isActive = (href: string) => {
    const path = pathname || "/"
    return href === "/" ? path === "/" : path.startsWith(href)
  }

  const iconClass = cn(
    "relative flex size-10 items-center justify-center rounded-circle transition-colors",
    overlay
      ? "bg-white/10 text-white ring-1 ring-inset ring-white/25 hover:bg-white/20"
      : "bg-well text-ink hover:text-blue"
  )

  return (
    <div className="fixed inset-x-0 top-0 z-50">
      <header
        className={cn(
          "w-full transition-all duration-300",
          overlay
            ? "border-b border-transparent bg-transparent"
            : "border-b border-line bg-white shadow-[0_8px_30px_rgba(0,0,0,0.06)] backdrop-blur-xl"
        )}
      >
        <div className="content-container flex h-[68px] items-center justify-between gap-4 lg:h-[76px]">
          <LocalizedClientLink
            href="/"
            className="shrink-0"
            aria-label="Scaper Choice home"
            data-testid="nav-store-link"
          >
            <Logo overlay={overlay} />
          </LocalizedClientLink>

          <div className="ml-auto flex items-center gap-2 md:gap-5">
            <nav className="hidden items-center gap-1 md:flex" aria-label="Main navigation">
              {NAV.map(({ href, label }) => (
                <LocalizedClientLink
                  key={href}
                  href={href}
                  className={cn(
                    "rounded-field px-4 py-2 font-body text-sm font-semibold transition-colors",
                    overlay
                      ? cn(
                          "text-white/85 hover:bg-white/10 hover:text-white",
                          isActive(href) && "bg-white/10 text-white"
                        )
                      : cn(
                          "hover:text-blue",
                          isActive(href) ? "text-blue" : "text-ink-2"
                        )
                  )}
                  data-testid={`nav-${label.toLowerCase()}-link`}
                >
                  {label}
                </LocalizedClientLink>
              ))}
            </nav>

            <div className="flex items-center gap-1 sm:gap-2">
              <SearchMenu
                products={products}
                triggerClassName={
                  overlay
                    ? "bg-none bg-white/10 text-white shadow-none ring-1 ring-inset ring-white/25 hover:bg-white/20"
                    : "bg-well text-ink hover:bg-well/80 hover:text-blue"
                }
              />

              <LocalizedClientLink
                href="/wishlist"
                aria-label="Wishlist"
                className={cn(iconClass, "hidden md:flex")}
                data-testid="nav-wishlist-link"
              >
                <Heart className="size-[18px]" aria-hidden />
                {wishlistCount > 0 && <Count value={wishlistCount} />}
              </LocalizedClientLink>

              <LocalizedClientLink
                href="/account"
                aria-label="Account"
                className={cn(iconClass, "hidden md:flex")}
                data-testid="nav-account-link"
              >
                <UserRound className="size-[18px]" aria-hidden />
              </LocalizedClientLink>

              <LocalizedClientLink
                href="/cart"
                aria-label="Cart"
                className={iconClass}
                data-testid="nav-cart-link"
              >
                <ShoppingBag className="size-[18px]" aria-hidden />
                {cartCount > 0 && <Count value={cartCount} />}
              </LocalizedClientLink>

              <IconButton
                aria-label={menuOpen ? "Close menu" : "Open menu"}
                aria-expanded={menuOpen}
                onClick={() => setMenuOpen((value) => !value)}
                className={cn(
                  "border-0 bg-transparent md:hidden",
                  overlay ? "text-white hover:text-white/70" : "text-ink hover:text-blue"
                )}
              >
                {menuOpen ? <X className="size-5" /> : <Menu className="size-5" />}
              </IconButton>
            </div>
          </div>
        </div>
      </header>

      {menuOpen && (
        <div className="animate-overlay-in border-b border-line bg-surface px-4 pb-6 pt-2 shadow-float md:hidden">
          <nav className="flex flex-col gap-1" aria-label="Mobile navigation">
            {NAV.map(({ href, label }) => (
              <LocalizedClientLink
                key={href}
                href={href}
                className={cn(
                  "rounded-field px-4 py-3 font-body text-[15px] font-semibold",
                  isActive(href) ? "bg-blue-tint text-blue" : "text-ink hover:bg-well"
                )}
              >
                {label}
              </LocalizedClientLink>
            ))}
          </nav>
          <LocalizedClientLink
            href="/wishlist"
            className={cn(
              "mt-4 flex items-center gap-3 rounded-field px-4 py-3 font-body text-[15px] font-semibold",
              isActive("/wishlist")
                ? "bg-blue-tint text-blue"
                : "text-ink hover:bg-well"
            )}
            data-testid="mobile-nav-wishlist-link"
          >
            <Heart className="size-[18px]" aria-hidden />
            Wishlist
            {wishlistCount > 0 && (
              <span className="ml-auto rounded-circle bg-blue px-2 py-0.5 text-xs font-semibold leading-5 text-white">
                {wishlistCount > 99 ? "99+" : wishlistCount}
              </span>
            )}
          </LocalizedClientLink>
          <LocalizedClientLink
            href="/account"
            className={cn(
              buttonVariants({ variant: "outline", size: "block", className: "mt-4" }),
              "justify-start"
            )}
          >
            <UserRound className="size-4" /> My account
          </LocalizedClientLink>
        </div>
      )}
    </div>
  )
}

function Count({ value }: { value: number }) {
  return (
    <span className="absolute -right-0.5 -top-0.5 flex min-w-[18px] items-center justify-center rounded-circle bg-blue px-1 text-[10px] font-semibold leading-[18px] text-white">
      {value > 99 ? "99+" : value}
    </span>
  )
}
