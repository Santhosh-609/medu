import { cn } from "@/lib/cn"

/** Navigation and header copy in one place. */
export const NAV_LINKS = [
  { href: "/", label: "Home" },
  { href: "/shop", label: "Shop" },
  { href: "/about", label: "About" },
  { href: "/contact", label: "Contact" },
] as const

export const HEADER_COPY = {
  homeLink: "Scaper Choice home",
  mainNav: "Main navigation",
  mobileNav: "Mobile navigation",
  search: "Search products",
  wishlist: "Wishlist",
  account: "Account",
  myAccount: "My account",
  cart: "Cart",
  openMenu: "Open menu",
  closeMenu: "Close menu",
} as const

/** The files are named for their opposite appearance; keep the mapping here. */
export const HEADER_LOGO = {
  onImage: "/logo/scaper-choice-black.svg",
  onSurface: "/logo/scaper-choice-white.svg",
} as const

/** Shared circular treatment for every header control, including the menu button. */
export function headerIconClass(overlay: boolean, extra?: string) {
  return cn(
    "relative flex size-10 items-center justify-center rounded-circle border-0 transition-colors",
    overlay
      ? "bg-none bg-white/10 text-white shadow-none ring-1 ring-inset ring-white/25 hover:bg-white/20"
      : "bg-none bg-well text-ink shadow-none hover:text-blue",
    extra
  )
}

/**
 * Links have no chip background in either state: white/off-white on the hero,
 * ink/gray on the solid header. The active item is marked with an underline.
 */
export function headerLinkClass(active: boolean, overlay: boolean) {
  return cn(
    "rounded-field px-4 py-2 font-body text-sm font-semibold transition-colors",
    "underline-offset-8",
    overlay
      ? cn(
          "text-white/70 hover:text-white",
          active && "text-white decoration-white underline decoration-2"
        )
      : cn(
          "text-ink-2 hover:text-ink",
          active && "text-ink decoration-ink underline decoration-2"
        )
  )
}
