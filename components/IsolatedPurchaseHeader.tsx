'use client'

import Image from 'next/image'
import { useCartStore } from '@/store/cartStore'
import { CartOutlineIcon } from '@/components/header/HeaderActionIcons'

export default function IsolatedPurchaseHeader() {
  const { openCart, getItemCount } = useCartStore()
  const itemCount = getItemCount()

  return (
    <div className="fixed top-0 left-0 right-0 z-50">
      <div className="flex h-7 items-center justify-center bg-[#122232] px-4">
        <p className="truncate text-center text-[11px] font-semibold uppercase tracking-wider text-white sm:text-xs">
          Exclusive offer — add to cart below to complete your purchase
        </p>
      </div>
      <header className="border-b border-[#122232]/10 bg-white/80 backdrop-blur-xl">
        <div className="mx-auto flex h-12 w-full max-w-7xl items-center justify-between px-4 sm:px-6 md:h-14 lg:px-8">
          <div
            className="relative h-6 w-[5.5rem] md:h-7 md:w-28"
            aria-hidden
          >
            <Image
              src="/fiberisefit dark logo.png"
              alt=""
              fill
              className="object-contain object-left select-none"
              sizes="112px"
              loading="eager"
            />
          </div>
          <button
            type="button"
            onClick={openCart}
            className="relative p-2 text-[#1a1a1a] transition-colors hover:opacity-70"
            aria-label="Open cart"
          >
            <CartOutlineIcon className="h-5 w-5" />
            {itemCount > 0 ? (
              <span className="absolute right-0 top-0 flex h-4 w-4 items-center justify-center rounded-full bg-[#1a1a1a] text-[10px] text-white">
                {itemCount}
              </span>
            ) : null}
          </button>
        </div>
      </header>
    </div>
  )
}
