export type WishlistItem = {
  handle: string
  title: string
  price: number
  compareAtPrice?: number
  image: string
  productId?: string
  variantId?: string
  savedAt: number
}

export function isWishlistItem(value: unknown): value is WishlistItem {
  if (!value || typeof value !== 'object') return false
  const item = value as WishlistItem
  return typeof item.handle === 'string' && item.handle.length > 0 && typeof item.title === 'string'
}

export function normalizeWishlistItem(value: unknown): WishlistItem | null {
  if (!isWishlistItem(value)) return null
  return {
    handle: value.handle,
    title: value.title,
    price: Number(value.price) || 0,
    compareAtPrice: value.compareAtPrice ? Number(value.compareAtPrice) : undefined,
    image: value.image || '',
    productId: value.productId,
    variantId: value.variantId,
    savedAt: Number(value.savedAt) || Date.now(),
  }
}

export function mergeWishlistItems(local: WishlistItem[], remote: WishlistItem[]) {
  const map = new Map<string, WishlistItem>()
  for (const item of [...remote, ...local]) {
    const current = map.get(item.handle)
    if (!current || item.savedAt >= current.savedAt) {
      map.set(item.handle, item)
    }
  }
  return [...map.values()].sort((a, b) => b.savedAt - a.savedAt)
}
