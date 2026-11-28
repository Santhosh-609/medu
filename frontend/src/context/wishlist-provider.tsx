"use client"

import { useCallback, useEffect, useMemo, useState } from "react"

import {
  WISHLIST_STORAGE_KEY,
  WishlistContext,
  type WishlistContextValue,
  type WishlistItem,
} from "@/context/wishlist-context"

export function WishlistProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<WishlistItem[]>([])
  const [hydrated, setHydrated] = useState(false)

  // Load after mount so server and client render the same first frame.
  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(WISHLIST_STORAGE_KEY)
      if (raw) setItems(JSON.parse(raw) as WishlistItem[])
    } catch {
      /* ignore malformed stored data */
    }
    setHydrated(true)
  }, [])

  useEffect(() => {
    if (!hydrated) return
    try {
      window.localStorage.setItem(WISHLIST_STORAGE_KEY, JSON.stringify(items))
    } catch {
      /* storage can be unavailable in private browsing */
    }
  }, [items, hydrated])

  const has = useCallback(
    (id: string) => items.some((item) => item.id === id),
    [items]
  )

  const add = useCallback((item: WishlistItem) => {
    setItems((prev) =>
      prev.some((existing) => existing.id === item.id) ? prev : [...prev, item]
    )
  }, [])

  const remove = useCallback((id: string) => {
    setItems((prev) => prev.filter((item) => item.id !== id))
  }, [])

  const toggle = useCallback((item: WishlistItem) => {
    setItems((prev) =>
      prev.some((existing) => existing.id === item.id)
        ? prev.filter((existing) => existing.id !== item.id)
        : [...prev, item]
    )
  }, [])

  const clear = useCallback(() => setItems([]), [])

  const value = useMemo<WishlistContextValue>(
    () => ({
      items,
      count: items.length,
      has,
      add,
      remove,
      toggle,
      clear,
    }),
    [items, has, add, remove, toggle, clear]
  )

  return (
    <WishlistContext.Provider value={value}>{children}</WishlistContext.Provider>
  )
}

export default WishlistProvider
