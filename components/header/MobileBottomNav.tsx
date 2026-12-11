'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { Heart, Search, User } from 'lucide-react'

function HomeNavIcon({ active }: { active: boolean }) {
  return (
    <svg viewBox="0 0 24 24" className="h-[22px] w-[22px]" aria-hidden>
      <path
        d="M4.15 10.55 12 4.15l7.85 6.4V19.2c0 .7-.55 1.25-1.25 1.25H14.4v-5.15h-4.8V20.45H5.4c-.7 0-1.25-.55-1.25-1.25V10.55Z"
        fill={active ? 'currentColor' : 'none'}
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinejoin="round"
        strokeLinecap="round"
      />
      {active ? <path d="M10.2 15.3h3.6V20.45h-3.6z" fill="#F7F4EE" /> : null}
    </svg>
  )
}

function ShopBagIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-[26px] w-[26px] text-white" aria-hidden fill="none">
      <path
        d="M7.2 8.4h9.6l.55 10.1H6.65L7.2 8.4Z"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinejoin="round"
      />
      <path
        d="M9.15 8.4V7.05a2.85 2.85 0 0 1 5.7 0V8.4"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinecap="round"
      />
      <path
        d="M9.4 14.35c.7.9 1.6 1.35 2.6 1.35s1.9-.45 2.6-1.35"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinecap="round"
      />
    </svg>
  )
}

type MobileBottomNavProps = {
  wishlistCount: number
  searchOpen: boolean
  onSearch: () => void
  onWishlist: () => void
  onAccount: () => void
}

function NavLabel({ children, active }: { children: string; active: boolean }) {
  return (
    <span
      className={`mt-0.5 text-[11px] leading-none ${
        active ? 'font-medium text-[#1F4031]' : 'font-normal text-[#8A847C]'
      }`}
    >
      {children}
    </span>
  )
}

function CountBadge({ count }: { count: number }) {
  if (count <= 0) return null
  return (
    <span className="absolute -right-1.5 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#1F4031] px-1 text-[9px] font-semibold text-white">
      {count > 9 ? '9+' : count}
    </span>
  )
}

export default function MobileBottomNav({
  wishlistCount,
  searchOpen,
  onSearch,
  onWishlist,
  onAccount,
}: MobileBottomNavProps) {
  const pathname = usePathname()
  const homeActive = pathname === '/' && !searchOpen
  const shopActive = (pathname.startsWith('/products/') || pathname === '/special-offer') && !searchOpen
  const accountActive = pathname.startsWith('/account') && !searchOpen

  const itemClass = (active: boolean) =>
    `relative flex h-full min-w-0 flex-1 flex-col items-center justify-center ${
      active ? 'text-[#1F4031]' : 'text-[#8A847C]'
    }`

  return (
    <nav
      data-mobile-bottom-nav
      className="pointer-events-none fixed inset-x-0 bottom-0 z-40 px-3 pb-[max(0.7rem,env(safe-area-inset-bottom,0px))] lg:hidden"
      aria-label="Primary"
    >
      <div className="pointer-events-auto relative mx-auto flex h-[4.35rem] max-w-md items-end rounded-full border border-[#EEE9DF] bg-[#FBF9F4] px-2 shadow-[0_8px_28px_rgba(31,40,31,0.12)]">
        <Link href="/" className={itemClass(homeActive)} aria-current={homeActive ? 'page' : undefined}>
          <HomeNavIcon active={homeActive} />
          <NavLabel active={homeActive}>Home</NavLabel>
        </Link>

        <button type="button" className={itemClass(searchOpen)} onClick={onSearch} aria-label="Search" aria-expanded={searchOpen}>
          <Search className="h-[22px] w-[22px]" strokeWidth={1.7} />
          <NavLabel active={searchOpen}>Search</NavLabel>
        </button>

        <div className="relative flex w-[4.6rem] shrink-0 flex-col items-center justify-end pb-[7px]">
          <Link
            href="/#products"
            aria-label="Shop FYBER packs"
            className={`-mt-8 flex h-[3.4rem] w-[3.4rem] items-center justify-center rounded-full shadow-[0_10px_22px_rgba(31,64,49,0.28)] transition-transform active:scale-95 ${
              shopActive ? 'bg-[#173528]' : 'bg-[#1F4031]'
            }`}
          >
            <ShopBagIcon />
          </Link>
          <NavLabel active={shopActive}>Shop</NavLabel>
        </div>

        <button type="button" className={itemClass(false)} onClick={onWishlist} aria-label="Wishlist">
          <span className="relative">
            <Heart
              className="h-[22px] w-[22px]"
              strokeWidth={1.7}
              fill={wishlistCount > 0 ? '#C45C5C' : 'none'}
              color={wishlistCount > 0 ? '#C45C5C' : 'currentColor'}
            />
            <CountBadge count={wishlistCount} />
          </span>
          <NavLabel active={false}>Wishlist</NavLabel>
        </button>

        <button type="button" className={itemClass(accountActive)} onClick={onAccount} aria-label="Account">
          <User className="h-[22px] w-[22px]" strokeWidth={accountActive ? 2.1 : 1.7} />
          <NavLabel active={accountActive}>Account</NavLabel>
        </button>
      </div>
    </nav>
  )
}
