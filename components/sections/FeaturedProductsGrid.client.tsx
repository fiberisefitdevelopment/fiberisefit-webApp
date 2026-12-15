'use client'

import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { Check, Loader2, ShoppingCart, Star } from 'lucide-react'
import { useCartStore } from '@/store/cartStore'
import { useHeroPackStore } from '@/store/heroPackStore'
import WishlistButton from '@/components/wishlist/WishlistButton'
import { useCampaignStore } from '@/store/campaignStore'
import { shouldAutoApplyCampaign } from '@/lib/campaign-scope'
import { trackInitiateCheckout } from '@/lib/meta-pixel'
import { openAiCheckoutFields } from '@/lib/openai-pixel'
import { useCheckoutOtp } from '@/hooks/useCheckoutOtp'
import type { StorefrontProduct } from '@/lib/shopify/fetch-products'

interface CardConfig {
  hasBadge: boolean
  badgeText: string
  badgeBg: string
  badgeTextColor: string
  isTopBanner: boolean
  title: string
  subtitle: string
  bottomTextSmall: string
  comparePrice: number
  rating: string
  ratingScore: number
  wrapperClass: string
  priceColorClass?: string
  features: [string, string]
}

function cardOrderClass(title: string): string {
  const t = title.toLowerCase()
  if (t.includes('transformation')) return 'order-1 md:order-2'
  if (t.includes('ultimate')) return 'order-2 md:order-1'
  if (t.includes('elite')) return 'order-3'
  return ''
}

function mobileCatalogRank(title: string): number {
  const t = title.toLowerCase()
  if (t.includes('ultimate')) return 0
  if (t.includes('transformation')) return 1
  if (t.includes('elite')) return 2
  return 3
}

function isTransformation(title: string): boolean {
  return title.toLowerCase().includes('transformation')
}

function isUltimate(title: string): boolean {
  return title.toLowerCase().includes('ultimate')
}

function isElite(title: string): boolean {
  return title.toLowerCase().includes('elite')
}

type CatalogThumb = { src: string } | { mobile: string; desktop: string }

function catalogThumbnail(product: StorefrontProduct): CatalogThumb {
  if (isUltimate(product.title)) {
    return {
      mobile: '/catalog/ultimate-pack-mobile.webp',
      desktop: '/catalog/ultimate-pack-desktop.webp',
    }
  }
  if (isElite(product.title)) {
    return {
      mobile: '/catalog/elite-pack-mobile.webp',
      desktop: '/catalog/elite-pack-desktop.webp',
    }
  }
  if (isTransformation(product.title)) {
    return {
      mobile: '/catalog/transformation-pack-mobile.webp',
      desktop: '/catalog/transformation-pack-desktop.webp',
    }
  }
  return { src: product.image || '/placeholder-product.png' }
}

function CatalogCardImage({ product }: { product: StorefrontProduct }) {
  const thumb = catalogThumbnail(product)
  const imgClass =
    'object-contain object-center p-1 group-hover:scale-[1.03] transition-transform duration-500'
  if ('mobile' in thumb) {
    return (
      <>
        <Image
          src={thumb.mobile}
          alt={product.title}
          fill
          loading="lazy"
          quality={90}
          sizes="78vw"
          className={`md:hidden ${imgClass}`}
        />
        <Image
          src={thumb.desktop}
          alt=""
          fill
          loading="lazy"
          quality={90}
          sizes="(max-width: 1200px) 320px, 340px"
          className={`hidden md:block ${imgClass}`}
        />
      </>
    )
  }
  return (
    <Image
      src={thumb.src}
      alt={product.title}
      fill
      loading="lazy"
      quality={90}
      sizes="(max-width: 768px) 78vw, (max-width: 1200px) 320px, 340px"
      className={imgClass}
    />
  )
}

function getCardConfig(title: string): CardConfig {
  const t = title.toLowerCase()

  if (t.includes('elite')) {
    return {
      hasBadge: true,
      badgeText: '120 DAYS',
      badgeBg: 'linear-gradient(90deg, #7a4450, #4e2a33)',
      badgeTextColor: '#f7f0ea',
      isTopBanner: true,
      title: 'Elite Pack',
      subtitle: 'Best for long-term results',
      bottomTextSmall: '120 Sachets',
      comparePrice: 8999,
      rating: '4.8',
      ratingScore: 4.8,
      wrapperClass: 'border border-black/[0.06] bg-white hover:shadow-[0_18px_40px_rgba(18,34,50,0.08)]',
      priceColorClass: 'text-gray-900 font-normal',
      features: ['Supports appetite control', 'Best for long-term results'],
    }
  }

  if (t.includes('ultimate')) {
    return {
      hasBadge: true,
      badgeText: '90 DAYS',
      badgeBg: 'linear-gradient(90deg, #e7eaee, #b7bcc4)',
      badgeTextColor: '#2a2e34',
      isTopBanner: true,
      title: 'Ultimate Pack',
      subtitle: '90 Sachets + Free Lyte Band',
      bottomTextSmall: '90 Sachets',
      comparePrice: 7999,
      rating: '4.8',
      ratingScore: 4.8,
      wrapperClass: 'border border-black/[0.06] bg-white hover:shadow-[0_18px_40px_rgba(18,34,50,0.08)]',
      priceColorClass: 'text-gray-900 font-normal',
      features: ['Supports appetite control', 'Includes Free Lyte Band'],
    }
  }

  return {
    hasBadge: true,
    badgeText: 'MOST POPULAR',
    badgeBg: 'linear-gradient(90deg, #f0cf82, #d9a84e)',
    badgeTextColor: '#3b2a0e',
    isTopBanner: true,
    title: 'Transformation Pack',
    subtitle: 'Best for daily cravings control',
    bottomTextSmall: '30 Sachets',
    comparePrice: 2999,
    rating: '4.9',
    ratingScore: 4.9,
    wrapperClass:
      'border border-[#e4c56a] bg-white shadow-[0_12px_36px_rgba(184,134,11,0.10)] hover:shadow-[0_18px_44px_rgba(184,134,11,0.16)]',
    priceColorClass: 'text-[#a67517] font-normal drop-shadow-sm',
    features: ['Supports appetite control', 'Promotes healthy digestion'],
  }
}

function StarRow({ score }: { score: number }) {
  return (
    <div className="flex items-center gap-px">
      {[1, 2, 3, 4, 5].map((i) => {
        const filled = i <= Math.floor(score)
        const half = !filled && i - 0.5 <= score
        return (
          <Star
            key={i}
            className={`w-3.5 h-3.5 ${
              filled
                ? 'fill-amber-400 text-amber-400'
                : half
                  ? 'fill-amber-400/50 text-amber-400'
                  : 'text-gray-300'
            }`}
            aria-hidden
          />
        )
      })}
    </div>
  )
}

type CardShellProps = {
  product: StorefrontProduct
  className?: string
  ariaHidden?: boolean
  copy?: number
  index?: number
  buyingId: string | null
  inCart: boolean
  onAddToCart: (product: StorefrontProduct, comparePrice: number) => void
  onBuyNow: (product: StorefrontProduct) => void
  onOpenCart: () => void
  highlighted?: boolean
}

function ProductCard({
  product,
  className = '',
  ariaHidden,
  copy,
  index,
  buyingId,
  inCart,
  onAddToCart,
  onBuyNow,
  onOpenCart,
  highlighted = false,
}: CardShellProps) {
  const cfg = getCardConfig(product.title)
  const displayPrice = product.price
  const comparePrice =
    product.comparePrice && product.comparePrice > displayPrice
      ? product.comparePrice
      : cfg.comparePrice
  const isAvailable = product.available

  const discountPct =
    comparePrice > displayPrice ? Math.round(((comparePrice - displayPrice) / comparePrice) * 100) : 0
  const isPopular = cfg.badgeText === 'MOST POPULAR'

  return (
    <article
      aria-hidden={ariaHidden || undefined}
      {...(typeof copy === 'number' ? { 'data-copy': copy, 'data-index': index } : {})}
      className={`relative flex flex-col rounded-[28px] overflow-visible transition-shadow duration-300 ease-out ${cfg.wrapperClass} ${
        highlighted ? 'z-10 ring-2 ring-[#122232] shadow-[0_18px_40px_rgba(18,34,50,0.14)]' : ''
      } ${className}`}
    >
      {isPopular ? (
        <span className="absolute -top-3 left-1/2 z-20 inline-flex -translate-x-1/2 items-center gap-1 whitespace-nowrap rounded-full bg-[#122232] px-2.5 py-0.5 text-[9px] font-semibold uppercase tracking-[0.08em] text-[#f0cf82] shadow-md md:whitespace-normal md:px-3 md:py-1 md:text-[10px] md:tracking-[0.14em]">
          ★ Most popular
        </span>
      ) : null}

      <Link
        href={`/products/${product.slug}`}
        className="relative mx-2.5 mt-2.5 block overflow-hidden rounded-[22px] bg-[#F2F0EB]"
        tabIndex={ariaHidden ? -1 : undefined}
      >
        <div className="relative aspect-square w-full overflow-hidden rounded-[22px] group">
          <CatalogCardImage product={product} />
          {isUltimate(product.title) ? (
            <span className="pointer-events-none absolute left-0 top-3.5 z-20 inline-flex items-center whitespace-nowrap rounded-r-full bg-black py-1 pl-2 pr-2.5 text-[9px] font-semibold tracking-wide text-white shadow-[4px_8px_16px_rgba(0,0,0,0.16)] after:absolute after:left-0 after:top-full after:border-r-[6px] after:border-t-[6px] after:border-r-transparent after:border-t-neutral-800 after:content-[''] md:top-5 md:py-[7px] md:pl-3 md:pr-3.5 md:text-[11px] md:after:border-r-[7px] md:after:border-t-[7px]">
              Free LYTE BAND
            </span>
          ) : null}
          <WishlistButton
            item={{
              handle: product.slug,
              title: product.title,
              price: product.price,
              compareAtPrice: product.comparePrice || undefined,
              image: product.image,
              productId: product.productId,
              variantId: product.id,
            }}
            className="absolute right-2.5 top-2.5 z-10 flex h-10 w-10 items-center justify-center rounded-full bg-white text-[#C45C5C] shadow-[0_4px_14px_rgba(18,34,50,0.22)] ring-1 ring-[#122232]/15"
          />
          <span className="pointer-events-none absolute bottom-2.5 left-1/2 z-10 -translate-x-1/2 rounded-full bg-[#122232] px-2.5 py-1 text-[11px] font-semibold tracking-wide text-white shadow-[0_4px_12px_rgba(18,34,50,0.25)]">
            {cfg.bottomTextSmall}
          </span>
        </div>
      </Link>

      <div className="flex flex-1 flex-col px-4 pb-5 pt-4 text-left md:px-5">
        <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#122232]/40">
          Weight management
        </p>
        <Link
          href={`/products/${product.slug}`}
          tabIndex={ariaHidden ? -1 : undefined}
          className="mt-1 whitespace-nowrap text-[1.05rem] font-semibold leading-none text-[#122232] md:whitespace-normal md:text-[1.35rem] md:leading-tight"
        >
          {cfg.title}
        </Link>
        <p className="mt-1 text-sm text-[#122232]/55">{cfg.subtitle}</p>
        <div className="mt-2 flex items-center gap-1.5">
          <StarRow score={cfg.ratingScore} />
          <span className="text-[13px] font-medium text-[#122232]">
            {cfg.rating}/5
          </span>
        </div>

        <div className="mt-4 flex flex-wrap items-end gap-2.5">
          <span className="text-[1.85rem] leading-none font-semibold text-[#122232]">
            ₹{displayPrice.toLocaleString('en-IN')}
          </span>
          {comparePrice > displayPrice ? (
            <>
              <span className="mb-0.5 text-sm text-[#122232]/35 line-through">
                ₹{comparePrice.toLocaleString('en-IN')}
              </span>
              <span className="mb-0.5 rounded-full bg-[#122232] px-2 py-0.5 text-[11px] font-semibold text-white">
                {discountPct}% OFF
              </span>
            </>
          ) : null}
        </div>

        <div className="mt-4 flex items-center gap-2">
          <button
            type="button"
            aria-label={
              !isAvailable ? 'Out of stock' : inCart ? 'Already added to cart' : 'Add to cart'
            }
            aria-pressed={inCart}
            title={inCart ? 'Already added' : 'Add to cart'}
            tabIndex={ariaHidden ? -1 : undefined}
            onClick={() => {
              if (!isAvailable) return
              if (inCart) {
                onOpenCart()
                return
              }
              onAddToCart(product, comparePrice)
            }}
            disabled={!isAvailable}
            className={`flex h-11 w-11 shrink-0 items-center justify-center gap-1.5 rounded-full border text-[13px] font-semibold tracking-wide transition-colors active:scale-[0.99] md:w-auto md:flex-1 ${
              !isAvailable
                ? 'border-gray-200 bg-gray-100 text-gray-400 cursor-not-allowed'
                : inCart
                  ? 'border-[#122232] bg-[#122232] text-white'
                  : isPopular
                    ? 'border-[#c9a227] bg-white text-[#122232] hover:bg-[#c9a227]/10'
                    : 'border-[#122232] bg-white text-[#122232] hover:bg-[#122232]/5'
            }`}
          >
            {inCart ? <Check className="h-4 w-4" strokeWidth={2.75} /> : <ShoppingCart className="h-4 w-4" strokeWidth={2.25} />}
            <span className="hidden md:inline">{inCart ? 'Added' : 'Add to Cart'}</span>
          </button>
          <button
            type="button"
            onClick={() => onBuyNow(product)}
            disabled={!isAvailable || buyingId === product.id}
            tabIndex={ariaHidden ? -1 : undefined}
            className={`flex h-11 flex-1 items-center justify-center gap-1 rounded-full text-[13px] font-semibold tracking-wide transition-colors active:scale-[0.99] ${
              isAvailable
                ? 'bg-[#122232] text-white hover:bg-[#1b2f44]'
                : 'bg-gray-200 text-gray-400 cursor-not-allowed'
            }`}
          >
            {buyingId === product.id ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : isAvailable ? (
              highlighted ? 'Order now' : 'Buy Now'
            ) : (
              'Out of stock'
            )}
          </button>
        </div>
      </div>
    </article>
  )
}

function MobileLoopCarousel({
  products,
  buyingId,
  cartItems,
  onAddToCart,
  onBuyNow,
  onOpenCart,
  highlightedSlug,
  highlightNonce,
}: {
  products: StorefrontProduct[]
  buyingId: string | null
  cartItems: { id: string }[]
  onAddToCart: (product: StorefrontProduct, comparePrice: number) => void
  onBuyNow: (product: StorefrontProduct) => void
  onOpenCart: () => void
  highlightedSlug: string | null
  highlightNonce: number
}) {
  const slides = useMemo(
    () => [...products].sort((a, b) => mobileCatalogRank(a.title) - mobileCatalogRank(b.title)),
    [products]
  )
  const scrollerRef = useRef<HTMLDivElement>(null)
  const readyRef = useRef(false)
  const [activeIndex, setActiveIndex] = useState(0)

  const cardAt = useCallback((copy: number, index: number) => {
    const el = scrollerRef.current
    if (!el) return null
    return el.querySelector<HTMLElement>(`[data-copy="${copy}"][data-index="${index}"]`)
  }, [])

  const copyWidth = useCallback(() => {
    const a = cardAt(0, 0)
    const b = cardAt(1, 0)
    if (!a || !b) return 0
    return b.offsetLeft - a.offsetLeft
  }, [cardAt])

  const nearest = useCallback(() => {
    const el = scrollerRef.current
    if (!el) return null
    const cards = [...el.querySelectorAll<HTMLElement>('[data-copy]')]
    const probe = el.scrollLeft + el.clientWidth / 2
    let best: HTMLElement | null = null
    let bestDist = Infinity
    for (const card of cards) {
      const dist = Math.abs(card.offsetLeft + card.offsetWidth / 2 - probe)
      if (dist < bestDist) {
        bestDist = dist
        best = card
      }
    }
    return best
  }, [])

  const scrollToCard = useCallback((card: HTMLElement, el: HTMLDivElement) => {
    el.scrollLeft = card.offsetLeft - (el.clientWidth - card.offsetWidth) / 2
  }, [])

  const startIndex = useMemo(() => {
    const index = slides.findIndex((product) => isTransformation(product.title))
    return index >= 0 ? index : 0
  }, [slides])

  const syncActive = useCallback(() => {
    const card = nearest()
    if (card?.dataset.index) setActiveIndex(Number(card.dataset.index))
  }, [nearest])

  const jumpToMiddle = useCallback(() => {
    const el = scrollerRef.current
    const card = cardAt(1, startIndex)
    if (!el || !card) return false
    el.style.scrollSnapType = 'none'
    scrollToCard(card, el)
    return true
  }, [cardAt, scrollToCard, startIndex])

  const wrapIfNeeded = useCallback(() => {
    if (!readyRef.current) return
    const el = scrollerRef.current
    const width = copyWidth()
    if (!el || width < 8) return
    const card = nearest()
    if (!card) return
    const copy = Number(card.dataset.copy)
    if (copy === 0 || copy === 2) {
      el.style.scrollSnapType = 'none'
      el.scrollLeft += copy === 0 ? width : -width
      requestAnimationFrame(() => {
        el.style.scrollSnapType = ''
      })
    }
    syncActive()
  }, [copyWidth, nearest, syncActive])

  useLayoutEffect(() => {
    const el = scrollerRef.current
    if (!el || slides.length === 0) return
    readyRef.current = false

    const place = () => {
      if (!jumpToMiddle()) return
      requestAnimationFrame(() => {
        el.style.scrollSnapType = ''
        readyRef.current = true
        setActiveIndex(startIndex)
        syncActive()
      })
    }

    place()
    const raf = requestAnimationFrame(place)
    const later = window.setTimeout(place, 150)
    return () => {
      cancelAnimationFrame(raf)
      window.clearTimeout(later)
    }
  }, [jumpToMiddle, slides.length, startIndex, syncActive])

  useEffect(() => {
    if (!highlightedSlug || !readyRef.current) return
    const el = scrollerRef.current
    const index = slides.findIndex((product) => product.slug === highlightedSlug)
    if (!el || index < 0) return
    const card = cardAt(1, index)
    if (!card) return
    el.style.scrollSnapType = 'none'
    scrollToCard(card, el)
    setActiveIndex(index)
    requestAnimationFrame(() => {
      el.style.scrollSnapType = ''
    })
  }, [highlightedSlug, highlightNonce, cardAt, scrollToCard, slides])

  useEffect(() => {
    const el = scrollerRef.current
    if (!el) return
    let timer = 0
    const onScroll = () => {
      if (!readyRef.current) return
      syncActive()
      window.clearTimeout(timer)
      timer = window.setTimeout(wrapIfNeeded, 80)
    }
    const onScrollEnd = () => wrapIfNeeded()
    el.addEventListener('scroll', onScroll, { passive: true })
    el.addEventListener('scrollend', onScrollEnd)
    return () => {
      window.clearTimeout(timer)
      el.removeEventListener('scroll', onScroll)
      el.removeEventListener('scrollend', onScrollEnd)
    }
  }, [nearest, syncActive, wrapIfNeeded])

  return (
    <div className="md:hidden -mx-4 sm:-mx-6">
      <div
        ref={scrollerRef}
        role="region"
        aria-roledescription="carousel"
        aria-label="Product packs"
        className="flex gap-3 overflow-x-auto snap-x snap-mandatory scrollbar-hide overscroll-x-contain pt-3 pb-1 px-[9%]"
        style={{ WebkitOverflowScrolling: 'touch' }}
      >
        {[0, 1, 2].flatMap((copy) =>
          slides.map((product, index) => (
            <ProductCard
              key={`${copy}-${product.id}`}
              product={product}
              ariaHidden={copy !== 1}
              buyingId={buyingId}
              inCart={cartItems.some((item) => item.id === product.id)}
              onAddToCart={onAddToCart}
              onBuyNow={onBuyNow}
              onOpenCart={onOpenCart}
              highlighted={product.slug === highlightedSlug}
              className="w-[82%] shrink-0 snap-center [scroll-snap-stop:always]"
              copy={copy}
              index={index}
            />
          ))
        )}
      </div>
      <div className="flex justify-center gap-2 mt-5" aria-hidden>
        {slides.map((product, index) => (
          <span
            key={product.id}
            className={`h-1.5 rounded-full transition-all ${
              index === activeIndex ? 'w-6 bg-[#1b2744]' : 'w-1.5 bg-[#1b2744]/25'
            }`}
          />
        ))}
      </div>
    </div>
  )
}

type FeaturedProductsGridProps = {
  products: StorefrontProduct[]
}

export default function FeaturedProductsGrid({ products }: FeaturedProductsGridProps) {
  const addItem = useCartStore((state) => state.addItem)
  const openCart = useCartStore((state) => state.openCart)
  const cartItems = useCartStore((state) => state.items)
  const activeCampaign = useCampaignStore((state) => state.activeCampaign)
  const highlightedSlug = useHeroPackStore((state) => state.slug)
  const highlightNonce = useHeroPackStore((state) => state.nonce)
  const [buyingId, setBuyingId] = useState<string | null>(null)
  const { requireVerifiedPhone, checkoutOtpModal } = useCheckoutOtp()

  useEffect(() => {
    const resetBuyingState = () => setBuyingId(null)
    window.addEventListener('pageshow', resetBuyingState)
    return () => window.removeEventListener('pageshow', resetBuyingState)
  }, [])

  const buyNow = (product: StorefrontProduct) => {
    if (!product.available || buyingId) return
    const campaignApplies = shouldAutoApplyCampaign(activeCampaign, {
      productHandle: product.slug,
      onCampaignPage: false,
    })

    void requireVerifiedPhone({
      orderLabel: product.title,
      orderTotal: product.price,
      onVerified: async (token, phoneDigits) => {
        setBuyingId(product.id)
        try {
          const response = await fetch('/api/checkout/create', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              ...(token ? { Authorization: `Bearer ${token}` } : {}),
            },
            body: JSON.stringify({
              items: [{ id: product.id, quantity: 1 }],
              ...(campaignApplies && activeCampaign ? { campaignSlug: activeCampaign.slug } : {}),
              ...(!token && phoneDigits ? { phone: phoneDigits } : {}),
              ...openAiCheckoutFields(),
            }),
          })
          const data = await response.json().catch(() => ({}))
          if (!response.ok || !data.checkoutUrl) {
            throw new Error(data.error || 'Failed to start checkout')
          }

          trackInitiateCheckout(
            [
              {
                contentName: product.title,
                contentIds: [product.id],
                value: product.price,
                quantity: 1,
              },
            ],
            product.price
          )
          window.location.href = data.checkoutUrl
        } catch (error) {
          setBuyingId(null)
          throw error
        }
      },
    })
  }

  const onAddToCart = (product: StorefrontProduct, comparePrice: number) => {
    addItem({
      id: product.id,
      title: product.title,
      price: product.price,
      compareAtPrice: comparePrice > product.price ? comparePrice : undefined,
      image: product.image,
      handle: product.slug,
    })
  }

  if (products.length === 0) {
    return <div className="text-center py-16 text-gray-400">No products found.</div>
  }

  return (
    <>
      <MobileLoopCarousel
        products={products}
        buyingId={buyingId}
        cartItems={cartItems}
        onAddToCart={onAddToCart}
        onBuyNow={buyNow}
        onOpenCart={openCart}
        highlightedSlug={highlightedSlug}
        highlightNonce={highlightNonce}
      />
      <div className="hidden md:grid md:grid-cols-3 gap-4 lg:gap-5 max-w-6xl mx-auto items-stretch pt-2">
        {products.map((product) => (
          <ProductCard
            key={product.id}
            product={product}
            buyingId={buyingId}
            inCart={cartItems.some((item) => item.id === product.id)}
            onAddToCart={onAddToCart}
            onBuyNow={buyNow}
            onOpenCart={openCart}
            highlighted={product.slug === highlightedSlug}
            className={cardOrderClass(product.title)}
          />
        ))}
      </div>
      {checkoutOtpModal}
    </>
  )
}
