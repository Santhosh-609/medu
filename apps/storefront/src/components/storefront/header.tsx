"use client"

import { Heart, Menu, ShoppingBag, UserRound, X } from "lucide-react"
import { HttpTypes } from "@medusajs/types"
import { usePathname } from "next/navigation"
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

function Logo() {
  return (
    <span className="flex items-center gap-2.5" aria-label="VideoLinks">
      <svg viewBox="0 0 32 32" className="h-7 w-7 shrink-0" aria-hidden="true">
        <path
          d="M16 1.8 28.3 8.9v14.2L16 30.2 3.7 23.1V8.9L16 1.8Z"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.1"
          strokeLinejoin="round"
        />
        <path d="m8 11 8 13 8-13h-5l-3 5.2L13 11H8Z" fill="currentColor" />
      </svg>
      <span className="font-display text-[19px] font-bold tracking-[-0.04em] text-ink sm:text-[22px]">
        Video<span className="text-blue">Links</span>
      </span>
    </span>
  )
}

export default function Header({
  cartCount,
  products,
}: {
  cartCount: number
  products: HttpTypes.StoreProduct[]
}) {
  const pathname = usePathname()
  const { count: wishlistCount } = useWishlist()
  const [scrolled, setScrolled] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8)
    onScroll()
    window.addEventListener("scroll", onScroll, { passive: true })
    return () => window.removeEventListener("scroll", onScroll)
  }, [])

  useEffect(() => {
    setMenuOpen(false)
  }, [pathname])

  const isActive = (href: string) => {
    const withoutLocale = pathname.replace(/^\/[a-z]{2}(?=\/|$)/, "") || "/"
    return href === "/"
      ? withoutLocale === "/"
      : withoutLocale.startsWith(href)
  }

  return (
    <div className="sticky top-0 z-50">
      <header
        className={cn(
          "w-full border-b transition-all duration-300",
          scrolled
            ? "border-line bg-surface/95 shadow-[0_8px_30px_rgba(0,0,0,0.06)] backdrop-blur-xl"
            : "border-transparent bg-surface/80 backdrop-blur-md"
        )}
      >
        <div className="content-container flex h-[68px] items-center justify-between gap-4 lg:h-[76px]">
          <LocalizedClientLink
            href="/"
            className="shrink-0"
            aria-label="VideoLinks home"
            data-testid="nav-store-link"
          >
            <Logo />
          </LocalizedClientLink>

          <nav className="hidden items-center gap-1 md:flex" aria-label="Main navigation">
            {NAV.map(({ href, label }) => (
              <LocalizedClientLink
                key={href}
                href={href}
                className={cn(
                  "rounded-field px-4 py-2 font-body text-sm font-semibold transition-colors hover:text-blue",
                  isActive(href) ? "text-blue" : "text-ink-2"
                )}
                data-testid={`nav-${label.toLowerCase()}-link`}
              >
                {label}
              </LocalizedClientLink>
            ))}
          </nav>

          <div className="flex items-center gap-1 sm:gap-2">
            <div className="hidden sm:block">
              <SearchMenu products={products} />
            </div>

            <LocalizedClientLink
              href="/wishlist"
              aria-label="Wishlist"
              className="relative flex size-10 items-center justify-center rounded-circle bg-well text-ink transition-colors hover:text-blue"
              data-testid="nav-wishlist-link"
            >
              <Heart className="size-[18px]" aria-hidden />
              {wishlistCount > 0 && <Count value={wishlistCount} />}
            </LocalizedClientLink>

            <LocalizedClientLink
              href="/account"
              aria-label="Account"
              className="hidden size-10 items-center justify-center rounded-circle bg-well text-ink transition-colors hover:text-blue sm:flex"
              data-testid="nav-account-link"
            >
              <UserRound className="size-[18px]" aria-hidden />
            </LocalizedClientLink>

            <LocalizedClientLink
              href="/cart"
              aria-label="Cart"
              className="relative flex size-10 items-center justify-center rounded-circle bg-well text-ink transition-colors hover:text-blue"
              data-testid="nav-cart-link"
            >
              <ShoppingBag className="size-[18px]" aria-hidden />
              {cartCount > 0 && <Count value={cartCount} />}
            </LocalizedClientLink>

            <IconButton
              aria-label={menuOpen ? "Close menu" : "Open menu"}
              aria-expanded={menuOpen}
              onClick={() => setMenuOpen((value) => !value)}
              className="border-0 bg-transparent md:hidden"
            >
              {menuOpen ? <X className="size-5" /> : <Menu className="size-5" />}
            </IconButton>
          </div>
        </div>
      </header>

      {menuOpen && (
        <div className="animate-overlay-in border-b border-line bg-surface px-4 pb-6 pt-2 shadow-float md:hidden">
          <div className="mb-4 sm:hidden">
            <SearchMenu products={products} />
          </div>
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
