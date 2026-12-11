'use client'

import { useAuth } from '@/contexts/AuthContext'
import { useLoginDialog } from '@/contexts/LoginDialogContext'
import { trackAddToWishlist } from '@/lib/meta-pixel'
import { useWishlistStore } from '@/store/wishlistStore'
import type { WishlistItem } from '@/lib/wishlist'

type WishlistButtonProps = {
  item: Omit<WishlistItem, 'savedAt'>
  className?: string
  iconClassName?: string
}

export default function WishlistButton({
  item,
  className = '',
  iconClassName = 'h-5 w-5',
}: WishlistButtonProps) {
  const saved = useWishlistStore((state) => state.has(item.handle))
  const toggle = useWishlistStore((state) => state.toggle)
  const { isAuthenticated, getIdToken } = useAuth()
  const { openLogin } = useLoginDialog()

  return (
    <button
      type="button"
      aria-pressed={saved}
      aria-label={saved ? `Remove ${item.title} from wishlist` : `Save ${item.title} to wishlist`}
      onClick={(event) => {
        event.preventDefault()
        event.stopPropagation()
        const added = toggle(item)
        if (added) {
          trackAddToWishlist({
            contentName: item.title,
            contentIds: [item.productId, item.variantId, item.handle],
            value: item.price,
            quantity: 1,
          })
          if (!isAuthenticated) openLogin(undefined, 'wishlist')
        }
        if (isAuthenticated) {
          void getIdToken().then((token) => {
            if (!token) return
            void fetch('/api/wishlist', {
              method: 'PUT',
              headers: {
                Authorization: `Bearer ${token}`,
                'Content-Type': 'application/json',
              },
              body: JSON.stringify({ items: useWishlistStore.getState().items }),
            })
          })
        }
      }}
      className={className}
    >
      <svg viewBox="0 0 24 24" className={iconClassName} aria-hidden>
        <path
          d="M12 20.15S4.4 15.2 4.4 9.85A4.35 4.35 0 0 1 12 7.4a4.35 4.35 0 0 1 7.6 2.45c0 5.35-7.6 10.3-7.6 10.3Z"
          fill={saved ? 'currentColor' : 'none'}
          stroke="currentColor"
          strokeWidth="1.65"
          strokeLinejoin="round"
        />
      </svg>
    </button>
  )
}
