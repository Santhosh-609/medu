type ProductWithImages = {
  thumbnail?: string | null
  images?: { url?: string | null }[] | null
}

/**
 * Medusa Admin does not always populate `thumbnail` when images are uploaded.
 * Fall back to the first image so product cards and menus never render empty.
 */
export function productImageUrl(product?: ProductWithImages | null): string | null {
  return product?.thumbnail || product?.images?.[0]?.url || null
}
