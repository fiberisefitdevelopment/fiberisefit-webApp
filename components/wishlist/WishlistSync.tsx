'use client'

import { useEffect, useRef } from 'react'
import { useAuth } from '@/contexts/AuthContext'
import { useWishlistStore } from '@/store/wishlistStore'

export default function WishlistSync() {
  const { isAuthenticated, loading, getIdToken } = useAuth()
  const hydrate = useWishlistStore((state) => state.hydrate)
  const mergeRemote = useWishlistStore((state) => state.mergeRemote)
  const syncedFor = useRef<string | null>(null)

  useEffect(() => {
    hydrate()
  }, [hydrate])

  useEffect(() => {
    if (loading || !isAuthenticated) {
      syncedFor.current = null
      return
    }
    let cancelled = false
    void (async () => {
      const token = await getIdToken()
      if (!token || cancelled || syncedFor.current === token) return
      syncedFor.current = token
      const local = useWishlistStore.getState().items
      const response = await fetch('/api/wishlist', {
        method: 'PUT',
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ items: local }),
      })
      if (!response.ok || cancelled) return
      const data = await response.json()
      if (Array.isArray(data.items)) mergeRemote(data.items)
    })()
    return () => {
      cancelled = true
    }
  }, [getIdToken, isAuthenticated, loading, mergeRemote])

  return null
}
