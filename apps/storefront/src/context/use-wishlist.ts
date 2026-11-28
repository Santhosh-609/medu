"use client"

import { useContext } from "react"

import { WishlistContext } from "@/context/wishlist-context"

export function useWishlist() {
  const ctx = useContext(WishlistContext)
  if (!ctx) {
    throw new Error("useWishlist must be used inside WishlistProvider")
  }
  return ctx
}

export default useWishlist
