import { cn } from "@/lib/cn"

/** Navigation and header copy in one place. */
export const NAV_LINKS = [
  { href: "/", label: "Home" },
  { href: "/shop", label: "Store" },
  { href: "/learn", label: "Learn" },
  { href: "/gallery", label: "Gallery" },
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
 * ink/gray on the solid header. The active item is marked by the sliding track
 * below the nav, not by the text itself.
 */
export function headerLinkClass(active: boolean, overlay: boolean) {
  return cn(
    "rounded-field px-4 py-2 font-body text-sm font-semibold transition-colors",
    overlay
      ? cn("text-white/70 hover:text-white", active && "text-white")
      : cn("text-ink-2 hover:text-ink", active && "text-ink")
  )
}

/**
 * The shared active-link indicator: one rounded bar that slides along the nav
 * so every link appears to share the same track. `visible` hides the bar when
 * the current route matches none of the nav items (cart, account, checkout...).
 */
export function headerNavTrackClass(visible: boolean, overlay: boolean) {
  return cn(
    // Fixed 40px pill, centred on the active link, so every tab shares the
    // same indicator length regardless of its label width.
    "pointer-events-none absolute bottom-0.5 left-0 h-0.5 w-10 -translate-x-1/2 rounded-full",
    "transition-[left,background-color,opacity] duration-300 ease-out",
    "motion-reduce:transition-none",
    overlay ? "bg-white" : "bg-ink",
    visible ? "opacity-100" : "opacity-0"
  )
}
