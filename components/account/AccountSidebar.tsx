'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import {
  Award,
  ChevronDown,
  Heart,
  Home,
  LifeBuoy,
  LogOut,
  MapPin,
  ShoppingBag,
  User,
} from 'lucide-react'
import { signOut } from 'firebase/auth'
import { auth } from '@/lib/firebase/config'
import { useWishlistStore } from '@/store/wishlistStore'

const navItems = [
  { href: '/account', label: 'Home', icon: Home, exact: true },
  { href: '/account/orders', label: 'My orders', icon: ShoppingBag, match: '/account/orders' },
  { href: '/account/details', label: 'My profile', icon: User },
  { href: '/account/membership', label: 'Membership', icon: Award },
  { href: '/account/tickets', label: 'Tickets', icon: LifeBuoy },
  { href: '/account/addresses', label: 'Addresses', icon: MapPin },
]

function isActive(pathname: string, item: (typeof navItems)[number]) {
  if (item.exact) return pathname === item.href
  if (item.match) return pathname === item.match || pathname.startsWith(`${item.match}/`)
  return pathname === item.href || pathname.startsWith(`${item.href}/`)
}

export function AccountSidebar({ customerName = '' }: { customerName?: string }) {
  const pathname = usePathname()
  const router = useRouter()
  const openWishlist = useWishlistStore((state) => state.openWishlist)
  const [menuOpen, setMenuOpen] = useState(false)

  useEffect(() => {
    setMenuOpen(false)
  }, [pathname])

  const currentItem = navItems.find((item) => isActive(pathname, item)) ?? navItems[0]
  const CurrentIcon = currentItem.icon

  const handleLogout = async () => {
    try {
      await signOut(auth)
      router.push('/')
    } catch (e) {
      console.error(e)
    }
  }

  const itemClass = (active: boolean) =>
    `flex w-full items-center gap-3 border-l-2 px-4 py-3 text-sm transition-colors ${
      active
        ? 'border-[#111111] bg-[#F6F6F6] font-medium text-[#111111]'
        : 'border-transparent text-[#6B6B6B] hover:bg-[#FAFAFA] hover:text-[#111111]'
    }`

  return (
    <aside className="w-full shrink-0 lg:w-[240px]">
      <div className="rounded-xl border border-[#EBEBEB] bg-white lg:sticky lg:top-28">
        <div className="hidden px-5 pb-3 pt-5 lg:block">
          <div className="flex h-14 w-14 items-center justify-center rounded-full bg-[#111111] text-white">
            <User className="h-7 w-7" strokeWidth={1.6} />
          </div>
          <p className="mt-3 text-sm font-medium leading-snug text-[#111111]">
            {customerName || 'Your profile'}
          </p>
        </div>
        <button
          type="button"
          className="flex w-full items-center justify-between gap-3 px-4 py-3 text-left lg:hidden"
          aria-expanded={menuOpen}
          aria-controls="account-nav"
          onClick={() => setMenuOpen((open) => !open)}
        >
          <span className="flex min-w-0 items-center gap-3">
            <CurrentIcon className="h-[18px] w-[18px] shrink-0 text-[#111111]" strokeWidth={1.6} />
            <span className="truncate text-sm font-medium text-[#111111]">{currentItem.label}</span>
          </span>
          <ChevronDown
            className={`h-5 w-5 shrink-0 text-[#6B6B6B] transition-transform ${menuOpen ? 'rotate-180' : ''}`}
            strokeWidth={1.6}
          />
        </button>
        <nav
          id="account-nav"
          className={`${menuOpen ? 'block border-t border-[#EBEBEB] pb-2' : 'hidden'} lg:block lg:border-0 lg:pb-2 lg:pt-2`}
        >
          {navItems.map((item) => {
            const Icon = item.icon
            const active = isActive(pathname, item)
            return (
              <Link key={item.href} href={item.href} className={itemClass(active)}>
                <Icon className="h-[18px] w-[18px] shrink-0" strokeWidth={1.6} />
                <span>{item.label}</span>
              </Link>
            )
          })}
          <button type="button" onClick={() => openWishlist()} className={itemClass(false)}>
            <Heart className="h-[18px] w-[18px] shrink-0" strokeWidth={1.6} />
            <span>Wishlist</span>
          </button>
          <button type="button" onClick={() => void handleLogout()} className={itemClass(false)}>
            <LogOut className="h-[18px] w-[18px] shrink-0" strokeWidth={1.6} />
            <span>Logout</span>
          </button>
        </nav>
      </div>
    </aside>
  )
}
