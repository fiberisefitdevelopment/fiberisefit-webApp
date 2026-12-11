'use client'

import { useEffect } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { ArrowRight, X } from 'lucide-react'
import { useAuth } from '@/contexts/AuthContext'
import { useLoginDialog } from '@/contexts/LoginDialogContext'
import { formatInr } from '@/lib/utils'
import { useCartStore } from '@/store/cartStore'
import { useWishlistStore } from '@/store/wishlistStore'
import type { WishlistItem } from '@/lib/wishlist'

function EmptyWishlistArt() {
  return (
    <svg viewBox="0 0 220 168" className="h-[132px] w-[172px]" aria-hidden>
      <circle cx="110" cy="92" r="68" fill="#E8EFE9" />
      <circle cx="110" cy="92" r="52" fill="#F7FBF8" />
      <path
        d="M110 128s-32-22-32-42a18 18 0 0 1 32-11 18 18 0 0 1 32 11c0 20-32 42-32 42Z"
        fill="none"
        stroke="#366F55"
        strokeWidth="2.2"
        strokeLinejoin="round"
      />
      <circle cx="46" cy="44" r="3.2" fill="#C9D8CE" />
      <circle cx="176" cy="58" r="2.4" fill="#C9D8CE" />
      <circle cx="168" cy="132" r="2" fill="#D7E4D4" />
    </svg>
  )
}

export default function WishlistDrawer() {
  const items = useWishlistStore((state) => state.items)
  const isOpen = useWishlistStore((state) => state.isOpen)
  const closeWishlist = useWishlistStore((state) => state.closeWishlist)
  const remove = useWishlistStore((state) => state.remove)
  const { isAuthenticated, getIdToken } = useAuth()
  const { openLogin } = useLoginDialog()
  const addItem = useCartStore((state) => state.addItem)
  const closeCart = useCartStore((state) => state.closeCart)

  useEffect(() => {
    if (!isOpen) return
    closeCart()
    const previous = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') closeWishlist()
    }
    window.addEventListener('keydown', onKey)
    return () => {
      document.body.style.overflow = previous
      window.removeEventListener('keydown', onKey)
    }
  }, [closeCart, closeWishlist, isOpen])

  const persist = () => {
    if (!isAuthenticated) return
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

  const addToBag = (item: WishlistItem) => {
    closeWishlist()
    addItem({
      id: item.variantId || item.handle,
      title: item.title,
      price: item.price,
      compareAtPrice: item.compareAtPrice,
      image: item.image || '',
      handle: item.handle,
      variantId: item.variantId,
    })
  }

  if (!isOpen) return null

  return (
    <>
      <button
        type="button"
        aria-label="Close wishlist"
        className="fixed inset-0 z-[70] bg-[#0F1C21]/45 backdrop-blur-[2px]"
        onClick={closeWishlist}
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Wishlist"
        className="animate-cart-panel fixed inset-x-0 bottom-0 z-[70] flex max-h-[92dvh] flex-col overflow-hidden rounded-t-[28px] bg-[#FAF8F3] shadow-[0_24px_80px_-24px_rgba(15,28,33,0.45)] lg:inset-y-0 lg:left-auto lg:right-0 lg:h-full lg:max-h-none lg:w-[400px] lg:rounded-none lg:border-l lg:border-[#E7E2D8]"
      >
        <div className="shrink-0 border-b border-[#EDE8DE] bg-[#FAF8F3]/95 px-5 pb-4 pt-3 lg:px-7 lg:pb-5 lg:pt-6">
          <div className="flex justify-center pb-2 lg:hidden" aria-hidden>
            <span className="h-1 w-10 rounded-full bg-[#D9D3C8]" />
          </div>
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-[#366F55]">
                Saved for later
              </p>
              <h2
                className="mt-1 font-serif text-[28px] leading-none tracking-tight text-[#171717]"
                style={{ fontFamily: 'var(--font-serif), Georgia, serif' }}
              >
                Wishlist
              </h2>
              <p className="mt-1.5 text-[13px] text-[#8A8680]">
                {items.length === 0
                  ? 'Nothing saved yet'
                  : items.length === 1
                    ? '1 pack waiting for you'
                    : `${items.length} packs waiting for you`}
              </p>
            </div>
            <button
              type="button"
              onClick={closeWishlist}
              className="mt-0.5 flex h-9 w-9 items-center justify-center rounded-full border border-[#E4E0D6] bg-white text-[#1a1a1a] transition-colors hover:border-[#0F1C21] hover:bg-[#0F1C21] hover:text-white"
              aria-label="Close wishlist"
            >
              <X className="h-4 w-4" strokeWidth={1.75} />
            </button>
          </div>
        </div>

        <div className="flex min-h-0 flex-1 flex-col overflow-y-auto">
          {items.length === 0 ? (
            <div className="flex flex-1 flex-col items-center justify-center px-8 pb-10 text-center">
              <EmptyWishlistArt />
              <h3
                className="mt-2 font-serif text-[26px] leading-tight text-[#171717]"
                style={{ fontFamily: 'var(--font-serif), Georgia, serif' }}
              >
                Your list is quiet
              </h3>
              <p className="mt-2 max-w-[260px] text-[14px] leading-relaxed text-[#8A8680]">
                Tap the heart on a FYBER pack. We&apos;ll keep it here until you&apos;re ready.
              </p>
              <Link
                href="/#products"
                onClick={closeWishlist}
                className="mt-7 inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#0F1C21] px-6 py-3.5 text-[13px] font-semibold tracking-[0.04em] text-white transition-colors hover:bg-[#1A2C33]"
              >
                Browse packs
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          ) : (
            <>
              {!isAuthenticated && (
                <button
                  type="button"
                  onClick={() => openLogin(undefined, 'wishlist')}
                  className="mx-5 mt-5 flex items-center justify-between gap-3 rounded-2xl border border-[#D7E4D4] bg-[#F3F7F4] px-4 py-3 text-left lg:mx-7"
                >
                  <span className="text-[13px] leading-snug text-[#2F5A46]">
                    Log in to keep this list on your number
                  </span>
                  <span className="shrink-0 text-[12px] font-semibold text-[#366F55]">Log in</span>
                </button>
              )}

              <ul className="flex flex-col px-5 pb-4 pt-2 lg:px-7">
                {items.map((item, index) => {
                  const compare =
                    item.compareAtPrice && item.compareAtPrice > item.price ? item.compareAtPrice : null
                  return (
                    <li
                      key={item.handle}
                      className={`py-5 ${index !== items.length - 1 ? 'border-b border-[#EDE8DE]' : ''}`}
                    >
                      <div className="flex gap-4">
                        <Link
                          href={`/products/${item.handle}`}
                          onClick={closeWishlist}
                          className="relative h-[104px] w-[88px] shrink-0 overflow-hidden rounded-2xl bg-[#F3F1E8] ring-1 ring-[#E7E2D8]"
                        >
                          {item.image ? (
                            <Image src={item.image} alt="" fill className="object-cover" sizes="88px" />
                          ) : null}
                        </Link>
                        <div className="flex min-w-0 flex-1 flex-col">
                          <Link
                            href={`/products/${item.handle}`}
                            onClick={closeWishlist}
                            className="text-[15px] font-semibold leading-snug text-[#171717] transition-colors hover:text-[#366F55]"
                          >
                            {item.title}
                          </Link>
                          <p className="mt-1.5 text-[15px] font-semibold tracking-tight text-[#171717]">
                            ₹{formatInr(item.price)}
                            {compare != null && (
                              <span className="ml-2 text-[13px] font-normal text-[#B0AAA2] line-through">
                                ₹{formatInr(compare)}
                              </span>
                            )}
                          </p>
                          <div className="mt-auto flex items-center gap-3 pt-3">
                            <button
                              type="button"
                              onClick={() => addToBag(item)}
                              className="rounded-full bg-[#0F1C21] px-4 py-2 text-[12px] font-semibold tracking-[0.04em] text-white transition-colors hover:bg-[#1A2C33]"
                            >
                              Add to bag
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                remove(item.handle)
                                persist()
                              }}
                              className="text-[12px] font-medium text-[#8A8680] underline-offset-4 transition-colors hover:text-[#171717] hover:underline"
                            >
                              Remove
                            </button>
                          </div>
                        </div>
                      </div>
                    </li>
                  )
                })}
              </ul>
            </>
          )}
        </div>

        {items.length > 0 && (
          <div className="shrink-0 border-t border-[#EDE8DE] bg-[#FAF8F3] px-5 py-4 lg:px-7">
            <Link
              href="/#products"
              onClick={closeWishlist}
              className="flex w-full items-center justify-center gap-2 rounded-full border border-[#0F1C21] bg-transparent py-3.5 text-[13px] font-semibold tracking-[0.04em] text-[#0F1C21] transition-colors hover:bg-[#0F1C21] hover:text-white"
            >
              Continue shopping
            </Link>
          </div>
        )}
      </div>
    </>
  )
}
