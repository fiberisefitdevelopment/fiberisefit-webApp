'use client'

import { useState, useEffect, useRef, type MouseEvent as ReactMouseEvent } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { usePathname, useRouter } from 'next/navigation'
import { ChevronDown, Menu, X } from 'lucide-react'
import {
  AccountAvatar,
  CartOutlineIcon,
  HeartOutlineIcon,
  SearchOutlineIcon,
} from '@/components/header/HeaderActionIcons'
import SearchOverlay from '@/components/header/SearchOverlay'
import { useCartStore } from '@/store/cartStore'
import { useAuth } from '@/contexts/AuthContext'
import { useLoginDialog } from '@/contexts/LoginDialogContext'
import { useWishlistStore } from '@/store/wishlistStore'
import { useCampaignStore } from '@/store/campaignStore'
import {
  NavigationMenu,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  navigationMenuTriggerStyle,
} from '@/components/ui/navigation-menu'
import { cn } from '@/lib/utils'

export default function Header() {
  const [isScrolled, setIsScrolled] = useState(false)
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false)
  const [productsOpen, setProductsOpen] = useState(false)
  const [isSearchOpen, setIsSearchOpen] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const searchPanelRef = useRef<HTMLDivElement>(null)
  const searchButtonRef = useRef<HTMLButtonElement>(null)
  const { openCart, closeCart, getItemCount, isOpen: isCartOpen } = useCartStore()
  const { isAuthenticated } = useAuth()
  const { openLogin } = useLoginDialog()
  const wishlistCount = useWishlistStore((state) => state.items.length)
  const hydrateWishlist = useWishlistStore((state) => state.hydrate)
  const openWishlist = useWishlistStore((state) => state.openWishlist)
  const { hydrateCampaign } = useCampaignStore()
  const router = useRouter()
  const pathname = usePathname()
  const itemCount = getItemCount()

  useEffect(() => {
    hydrateCampaign()
    hydrateWishlist()
  }, [hydrateCampaign, hydrateWishlist])

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 50)
    }
    window.addEventListener('scroll', handleScroll, { passive: true })
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  useEffect(() => {
    if (isCartOpen) {
      setIsSearchOpen(false)
      setIsMobileMenuOpen(false)
    }
  }, [isCartOpen])

  useEffect(() => {
    setIsSearchOpen(false)
    setSearchQuery('')
    setIsMobileMenuOpen(false)
  }, [pathname])

  useEffect(() => {
    if (!isMobileMenuOpen) {
      setProductsOpen(false)
      return
    }
    document.body.style.overflow = 'hidden'
    return () => {
      if (!useCartStore.getState().isOpen) document.body.style.overflow = ''
    }
  }, [isMobileMenuOpen])

  useEffect(() => {
    if (!isSearchOpen) return
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setIsSearchOpen(false)
    }
    const onPointerDown = (event: MouseEvent) => {
      const target = event.target as HTMLElement
      if (searchPanelRef.current?.contains(target)) return
      if (searchButtonRef.current?.contains(target)) return
      setIsSearchOpen(false)
    }
    window.addEventListener('keydown', onKey)
    document.addEventListener('mousedown', onPointerDown)
    return () => {
      window.removeEventListener('keydown', onKey)
      document.removeEventListener('mousedown', onPointerDown)
    }
  }, [isSearchOpen])

  const closeSearch = () => {
    setIsSearchOpen(false)
    setSearchQuery('')
  }

  const goToCatalog = (event: ReactMouseEvent<HTMLAnchorElement>) => {
    setIsMobileMenuOpen(false)
    if (pathname !== '/') return
    event.preventDefault()
    window.requestAnimationFrame(() => {
      document.getElementById('products')?.scrollIntoView({ behavior: 'smooth' })
    })
  }

  const navLinks = [
    { name: 'SCIENCE', href: '/science' },
    { name: 'CONTACT', href: '/contact-us?from=nav' },
    { name: 'LYTE', href: '/lyte' },
    { name: 'BLOGS', href: '/blogs' },
    { name: 'MEDIA', href: '/media' },
    { name: 'SHOP NOW', href: '/#products' },
  ]

  const mobileProducts = [
    { name: 'Transformation Pack', href: '/products/transformation-pack' },
    { name: 'Ultimate Pack', href: '/products/ultimate-pack' },
    { name: 'Elite Pack', href: '/products/elite-pack' },
  ]

  return (
    <>
      <div className="fixed top-0 left-0 right-0 z-50">
      {/* Announcement Bar - Single Marquee */}
      <div className="flex h-7 items-center overflow-hidden bg-[#122232]">
        <div className="flex w-max animate-marquee-text whitespace-nowrap">
          {[...Array(20)].map((_, i) => (
            <div key={i} className="flex gap-12 flex-shrink-0 pr-12 items-center">
              <span className="text-xs md:text-sm text-white tracking-wider">Introductory UpTo 50% OFF</span>
              <span className="text-xs md:text-sm text-white tracking-wider">India’s first Craving Control Supplement</span>
              <span className="text-xs md:text-sm text-white tracking-wider">Sustainable Weight Management</span>
              <span className="text-xs md:text-sm text-white tracking-wider">Free Shipping PAN India</span>
            </div>
          ))}
        </div>
      </div>

      {/* Transparent Frosty Navbar */}
      <header
        className={`transition-all duration-500 ${
          isScrolled ? 'bg-white/80 backdrop-blur-xl shadow-sm' : 'bg-white/70 backdrop-blur-lg'
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="relative flex items-center h-12 md:h-14 w-full">
            <div className="lg:hidden w-10 flex-shrink-0 flex items-center justify-start">
              <button
                type="button"
                className="p-1.5 transition-colors text-[#1a1a1a]"
                onClick={() => {
                  if (isMobileMenuOpen) {
                    setIsMobileMenuOpen(false)
                    return
                  }
                  closeCart()
                  useWishlistStore.getState().closeWishlist()
                  setIsSearchOpen(false)
                  setIsMobileMenuOpen(true)
                }}
                aria-label="Toggle menu"
                aria-expanded={isMobileMenuOpen}
              >
                {isMobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
              </button>
            </div>

            <Link
              href="/"
              className="flex-shrink-0 relative h-6 w-[5.5rem] md:h-7 md:w-28"
              aria-label="Fiberise - Go to home"
            >
              <Image
                src="/fiberisefit dark logo.png"
                alt=""
                aria-hidden
                fill
                className="object-contain object-left select-none text-transparent"
                sizes="112px"
                loading="eager"
              />
            </Link>

            <NavigationMenu className="hidden lg:flex absolute left-1/2 -translate-x-1/2 z-10">
              <NavigationMenuList className="flex items-center gap-0">
                {navLinks.map((link) => {
                  const isShopNow = link.href === '/#products'
                  return (
                  <NavigationMenuItem key={link.name}>
                    <NavigationMenuLink
                      asChild
                      className={cn(
                        navigationMenuTriggerStyle(),
                        isShopNow
                          ? 'h-auto rounded-full bg-[#122232] px-4 py-2 text-xs font-semibold uppercase tracking-wider text-[#E8D5A8] hover:bg-[#122232] hover:text-[#E8D5A8] hover:opacity-90 focus:bg-[#122232] focus:text-[#E8D5A8]'
                          : 'h-auto bg-transparent px-3 py-2 text-xs font-semibold uppercase tracking-wider text-[#1a1a1a] hover:bg-transparent hover:opacity-70'
                      )}
                    >
                      <Link href={link.href} onClick={link.href === '/#products' ? goToCatalog : undefined}>
                        {link.name}
                      </Link>
                    </NavigationMenuLink>
                  </NavigationMenuItem>
                  )
                })}
              </NavigationMenuList>
            </NavigationMenu>

            <div className="ml-auto flex items-center justify-end gap-0.5 sm:gap-2">
              <button
                type="button"
                className="relative p-2 text-[#1a1a1a] transition-colors hover:opacity-70"
                aria-label="Wishlist"
                onClick={() => {
                  setIsSearchOpen(false)
                  setIsMobileMenuOpen(false)
                  closeCart()
                  openWishlist()
                }}
              >
                <HeartOutlineIcon className={`h-5 w-5 ${wishlistCount > 0 ? 'fill-current text-[#C45C5C]' : ''}`} />
                {wishlistCount > 0 && (
                  <span className="absolute right-0.5 top-0.5 flex h-3.5 min-w-3.5 items-center justify-center rounded-full bg-[#C45C5C] px-1 text-[9px] font-bold text-white">
                    {wishlistCount}
                  </span>
                )}
              </button>

              <button
                ref={searchButtonRef}
                type="button"
                onClick={() => {
                  closeCart()
                  setIsMobileMenuOpen(false)
                  setIsSearchOpen((open) => !open)
                }}
                className="p-2 text-[#1a1a1a] transition-colors hover:opacity-70"
                aria-label="Search"
                aria-expanded={isSearchOpen}
              >
                <SearchOutlineIcon className="h-5 w-5" />
              </button>

              <button
                type="button"
                onClick={() => {
                  setIsSearchOpen(false)
                  setIsMobileMenuOpen(false)
                  useWishlistStore.getState().closeWishlist()
                  openCart()
                }}
                className="relative p-2 text-[#1a1a1a] transition-colors hover:opacity-70"
                aria-label="Shopping cart"
              >
                <CartOutlineIcon className="h-5 w-5" />
                {itemCount > 0 && (
                  <span className="absolute top-0 right-0 flex h-4 w-4 items-center justify-center rounded-full bg-[#1a1a1a] text-[10px] text-white">
                    {itemCount}
                  </span>
                )}
              </button>

              <button
                type="button"
                onClick={() => {
                  setIsSearchOpen(false)
                  setIsMobileMenuOpen(false)
                  if (isAuthenticated) {
                    router.push('/account')
                    return
                  }
                  closeCart()
                  openLogin()
                }}
                className="flex h-10 w-10 items-center justify-center"
                aria-label={isAuthenticated ? 'My Account' : 'Login'}
              >
                <AccountAvatar authenticated={isAuthenticated} />
              </button>
            </div>
          </div>
        </div>

      </header>
      </div>

      <SearchOverlay
        open={isSearchOpen}
        query={searchQuery}
        onQueryChange={setSearchQuery}
        onClose={closeSearch}
        panelRef={searchPanelRef}
      />

      {isMobileMenuOpen && (
        <div className="fixed inset-x-0 bottom-0 top-[calc(1.75rem+3rem)] z-[60] md:top-[calc(1.75rem+3.5rem)] lg:hidden">
          <button
            type="button"
            className="absolute inset-0 bg-[#122232]/40 backdrop-blur-[2px]"
            aria-label="Close menu"
            onClick={() => setIsMobileMenuOpen(false)}
          />
          <nav className="animate-menu-drawer absolute bottom-0 left-0 top-0 flex w-[min(15.5rem,68vw)] flex-col bg-[#F6F3EC] shadow-[16px_0_48px_rgba(18,34,50,0.2)]">
            <div className="border-b border-[#122232]/10 px-5 pb-3 pt-5">
              <p className="text-[10px] font-semibold uppercase tracking-[0.32em] text-[#C4A574]">Explore</p>
            </div>

            <div className="flex-1 overflow-y-auto px-3 py-4">
              {navLinks.filter((link) => link.href !== '/#products').map((link, index) => {
                const path = link.href.split('?')[0]
                const active = pathname === path || pathname.startsWith(`${path}/`)
                const showProducts = link.name === 'BLOGS'
                return (
                  <div key={link.name}>
                    <Link
                      href={link.href}
                      style={{ animationDelay: `${index * 60}ms` }}
                      className={`animate-menu-item mb-1 flex items-center justify-between rounded-xl px-3 py-3 text-[13px] font-semibold uppercase tracking-[0.18em] transition-colors ${
                        active ? 'bg-white text-[#122232] shadow-sm' : 'text-[#122232]/80 hover:bg-white/70'
                      }`}
                      onClick={() => setIsMobileMenuOpen(false)}
                    >
                      {link.name}
                      {active ? <span className="h-1.5 w-1.5 rounded-full bg-[#C4A574]" /> : null}
                    </Link>
                    {showProducts ? (
                      <div
                        className="animate-menu-item mb-1"
                        style={{ animationDelay: `${index * 60 + 30}ms` }}
                      >
                        <button
                          type="button"
                          className={`flex w-full items-center justify-between rounded-xl px-3 py-3 text-left text-[13px] font-semibold uppercase tracking-[0.18em] text-[#122232]/80 transition-colors ${
                            productsOpen ? 'bg-white text-[#122232] shadow-sm' : 'hover:bg-white/70'
                          }`}
                          aria-expanded={productsOpen}
                          onClick={() => setProductsOpen((open) => !open)}
                        >
                          Products
                          <ChevronDown
                            className={`h-4 w-4 text-[#C4A574] transition-transform duration-300 ${
                              productsOpen ? 'rotate-180' : ''
                            }`}
                          />
                        </button>
                        <div
                          className={`grid transition-[grid-template-rows] duration-300 ${
                            productsOpen ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]'
                          }`}
                        >
                          <div className="overflow-hidden">
                            <div className="ml-3 mt-1 space-y-0.5 border-l border-[#C4A574]/40 pl-3">
                              {mobileProducts.map((product) => (
                                <Link
                                  key={product.href}
                                  href={product.href}
                                  className="block rounded-lg px-2 py-2 text-[13px] text-[#122232]/70 transition-colors hover:bg-white hover:text-[#122232]"
                                  onClick={() => setIsMobileMenuOpen(false)}
                                >
                                  {product.name}
                                </Link>
                              ))}
                            </div>
                          </div>
                        </div>
                      </div>
                    ) : null}
                  </div>
                )
              })}
            </div>

            <div className="space-y-2 border-t border-[#122232]/10 p-4">
              <Link
                href="/#products"
                className="flex h-11 items-center justify-center rounded-full bg-[#122232] text-[11px] font-semibold uppercase tracking-[0.2em] text-[#E8D5A8] transition-opacity hover:opacity-90"
                onClick={goToCatalog}
              >
                Shop Now
              </Link>
              <Link
                href="/special-offer"
                className="flex h-11 items-center justify-center rounded-full border border-[#122232]/15 text-[11px] font-semibold uppercase tracking-[0.2em] text-[#122232] transition-colors hover:bg-white"
                onClick={() => setIsMobileMenuOpen(false)}
              >
                Shop FYBER
              </Link>
            </div>
          </nav>
        </div>
      )}
    </>
  )
}
