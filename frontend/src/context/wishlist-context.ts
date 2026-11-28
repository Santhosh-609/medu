import { createContext } from "react"

export type WishlistItem = {
  id: string
  handle: string
  title: string
  thumbnail?: string | null
  price?: string
}

export type WishlistContextValue = {
  items: WishlistItem[]
  count: number
  has: (id: string) => boolean
  add: (item: WishlistItem) => void
  remove: (id: string) => void
  toggle: (item: WishlistItem) => void
  clear: () => void
}

export const WISHLIST_STORAGE_KEY = "scaper_choice-wishlist-v1"

export const WishlistContext = createContext<WishlistContextValue | null>(null)
