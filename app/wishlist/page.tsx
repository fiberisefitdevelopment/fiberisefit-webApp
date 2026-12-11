'use client'

import { useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { useWishlistStore } from '@/store/wishlistStore'

export default function WishlistPage() {
  const router = useRouter()
  const openWishlist = useWishlistStore((state) => state.openWishlist)

  useEffect(() => {
    openWishlist()
    router.replace('/')
  }, [openWishlist, router])

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#F5F3EF] pt-28">
      <p className="text-sm text-[#8A8680]">Opening wishlist…</p>
    </div>
  )
}
