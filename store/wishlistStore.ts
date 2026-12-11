import { create } from 'zustand'
import {
  mergeWishlistItems,
  normalizeWishlistItem,
  type WishlistItem,
} from '@/lib/wishlist'

const STORAGE_KEY = 'fiberise_wishlist'

function readLocal(): WishlistItem[] {
  if (typeof window === 'undefined') return []
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw)
    if (!Array.isArray(parsed)) return []
    return parsed.map(normalizeWishlistItem).filter((item): item is WishlistItem => item !== null)
  } catch {
    return []
  }
}

function writeLocal(items: WishlistItem[]) {
  if (typeof window === 'undefined') return
  localStorage.setItem(STORAGE_KEY, JSON.stringify(items))
}

interface WishlistStore {
  items: WishlistItem[]
  isOpen: boolean
  hydrated: boolean
  hydrate: () => void
  openWishlist: () => void
  closeWishlist: () => void
  has: (handle: string) => boolean
  toggle: (item: Omit<WishlistItem, 'savedAt'> & { savedAt?: number }) => boolean
  remove: (handle: string) => void
  mergeRemote: (remote: WishlistItem[]) => WishlistItem[]
}

export const useWishlistStore = create<WishlistStore>((set, get) => ({
  items: [],
  isOpen: false,
  hydrated: false,
  hydrate: () => {
    if (get().hydrated) return
    set({ items: readLocal(), hydrated: true })
  },
  openWishlist: () => set({ isOpen: true }),
  closeWishlist: () => set({ isOpen: false }),
  has: (handle) => get().items.some((item) => item.handle === handle),
  toggle: (item) => {
    const handle = item.handle
    const exists = get().items.some((entry) => entry.handle === handle)
    const next = exists
      ? get().items.filter((entry) => entry.handle !== handle)
      : [
          {
            handle,
            title: item.title,
            price: item.price,
            compareAtPrice: item.compareAtPrice,
            image: item.image,
            productId: item.productId,
            variantId: item.variantId,
            savedAt: Date.now(),
          },
          ...get().items,
        ]
    writeLocal(next)
    set({ items: next, hydrated: true })
    return !exists
  },
  remove: (handle) => {
    const next = get().items.filter((item) => item.handle !== handle)
    writeLocal(next)
    set({ items: next })
  },
  mergeRemote: (remote) => {
    const next = mergeWishlistItems(get().items, remote)
    writeLocal(next)
    set({ items: next, hydrated: true })
    return next
  },
}))
