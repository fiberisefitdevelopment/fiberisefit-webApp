'use client'

import { useState, useEffect, useMemo, useRef } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { ShoppingCart, Star, ShieldCheck, Truck, Award, Minus, Plus } from 'lucide-react'
import SlidingImageGallery from '@/components/SlidingImageGallery'
import AssortedFlavourChips from '@/components/AssortedFlavourChips'
import PaymentIcons from '@/components/PaymentIcons'
import WishlistButton from '@/components/wishlist/WishlistButton'
import OfferBenefitsSection from '@/components/sections/OfferBenefitsSection'
import ReelsSection from '@/components/sections/ReelsSection'
import ResultsTimeline from '@/components/sections/ResultsTimeline'
import EnergyResetSection from '@/components/sections/EnergyResetSection'
import ProductReviewsSection from '@/components/sections/ProductReviewsSection'
import ProductFaqSection from '@/components/sections/ProductFaqSection'
import { formatInr } from '@/lib/utils'
import {
  getPdProductConfig,
  getProductPricingOverride,
  isLinkDiscountProduct,
  type PdProductConfig,
} from '@/lib/hidden-products'
import { getProductRatingBySlug } from '@/lib/product-ratings'
import { isJuneTransformCampaignPath, shouldAutoApplyCampaign } from '@/lib/campaign-scope'
import { getPackPdp, themedPackContentSlug } from '@/lib/pack-pdp-content'
import { STARTER_PACK_HERO_IMAGE, isStarterPackHandle, withStarterPackHero } from '@/lib/starter-pack-hero'
import { STARTER_COMBO_MIN_QTY } from '@/lib/starter-combo'
import { useCartStore } from '@/store/cartStore'
import { useCampaignStore } from '@/store/campaignStore'
import {
  getShopifyVariantId,
  withTransformationPackAssortedVariant,
} from '@/lib/transformation-pack-variants'
import { trackAddToCart, trackInitiateCheckout, trackViewContent } from '@/lib/meta-pixel'
import { openAiCheckoutFields } from '@/lib/openai-pixel'
import { useCheckoutOtp } from '@/hooks/useCheckoutOtp'

const NAVY = '#122232'
const GOLD = '#C4A574'
const CREAM = '#F6F3EC'

interface ProductVariant {
  id: string
  gid: string
  name: string
  price: number
  compareAtPrice?: number | null
  available: boolean
}

interface Product {
  id: string
  productId?: string
  title: string
  handle: string
  description: string
  price: number
  comparePrice?: number | null
  image: string
  images: string[]
  available: boolean
  variants: ProductVariant[]
  slug: string
}

interface Props {
  slug: string
  initialProduct?: Product | null
  isJuneTransformPage?: boolean
  isIsolatedPurchasePage?: boolean
  cmsPricing?: PdProductConfig | null
  campaignBadge?: string
}

export default function TransformationProductPage({
  slug,
  initialProduct = null,
  isJuneTransformPage = false,
  isIsolatedPurchasePage = false,
  cmsPricing = null,
  campaignBadge = '',
}: Props) {
  const contentSlug = themedPackContentSlug(slug) ?? slug
  const C = getPackPdp(contentSlug)
  const pathname = usePathname()
  const onJuneCampaignPage = isJuneTransformPage || isJuneTransformCampaignPath(pathname)
  const { addItem } = useCartStore()
  const { requireVerifiedPhone, checkoutOtpModal } = useCheckoutOtp()
  const { activeCampaign, activateCampaign } = useCampaignStore()
  const [product, setProduct] = useState<Product | null>(() =>
    initialProduct ? withTransformationPackAssortedVariant(initialProduct, slug) : null
  )
  const [loading, setLoading] = useState(!initialProduct)
  const [error, setError] = useState<string | null>(null)
  const [selectedVariant, setSelectedVariant] = useState<ProductVariant | null>(null)
  const [selectedImageIndex, setSelectedImageIndex] = useState(0)
  const [quantity, setQuantity] = useState(1)
  const [isCheckingOut, setIsCheckingOut] = useState(false)
  const [reviewRating, setReviewRating] = useState<{ averageRating: number; totalCount: number } | null>(null)
  const buyNowRef = useRef<HTMLDivElement>(null)
  const [showStickyCtas, setShowStickyCtas] = useState(false)

  useEffect(() => {
    async function fetchProduct() {
      try {
        setLoading(true)
        setError(null)
        const response = await fetch(`/api/shopify/product/${slug}`, { cache: 'no-store' })
        if (!response.ok) {
          const errorData = await response.json().catch(() => ({ error: 'Unknown error' }))
          setError(errorData.error || `Failed to load product (${response.status})`)
          return
        }
        const data = await response.json()
        if (data.error) {
          setError(data.error)
          return
        }
        if (data.product) {
          const p = withTransformationPackAssortedVariant(data.product as Product, slug)
          setProduct(p)
          if (p.variants?.length) {
            setSelectedVariant(
              slug.includes('transformation')
                ? (p.variants.find((v: ProductVariant) => /assorted/i.test(v.name)) ?? p.variants[0])
                : (p.variants.find((v: ProductVariant) => v.available) ?? p.variants[0])
            )
          }
        } else {
          setError('Product data not found')
        }
      } catch (err: unknown) {
        setError(`Failed to load product: ${err instanceof Error ? err.message : 'Network error'}`)
      } finally {
        setLoading(false)
      }
    }

    if (slug && !initialProduct) {
      void fetchProduct()
    } else if (initialProduct) {
      const p = withTransformationPackAssortedVariant(initialProduct, slug)
      setProduct(p)
      if (p.variants?.length) {
        setSelectedVariant(
          slug.includes('transformation')
            ? (p.variants.find((v: ProductVariant) => /assorted/i.test(v.name)) ?? p.variants[0])
            : (p.variants.find((v: ProductVariant) => v.available) ?? p.variants[0])
        )
      }
    }
  }, [slug, initialProduct])

  useEffect(() => {
    if (!contentSlug) return
    let cancelled = false
    async function fetchReviewSummary() {
      try {
        const res = await fetch(`/api/products/${encodeURIComponent(contentSlug)}/reviews`, { cache: 'no-store' })
        const data = await res.json()
        if (cancelled) return
        if (typeof data.averageRating === 'number' && typeof data.totalCount === 'number') {
          setReviewRating({ averageRating: data.averageRating, totalCount: data.totalCount })
        }
      } catch {
        if (!cancelled) setReviewRating(null)
      }
    }
    void fetchReviewSummary()
    return () => {
      cancelled = true
    }
  }, [contentSlug])

  const displayImages = useMemo(() => {
    const fallback = C.fallbackImage
    if (!product) return [fallback]
    const raw =
      product.images?.length > 0 ? product.images : product.image ? [product.image] : [fallback]
    const next = withStarterPackHero(slug, raw, { includeHero: false })
    return next.length > 0 ? next : [fallback]
  }, [product, slug, C.fallbackImage])

  useEffect(() => {
    if (displayImages.length <= 1) return
    const id = window.setInterval(() => {
      setSelectedImageIndex((prev) => (prev + 1) % displayImages.length)
    }, 5000)
    return () => window.clearInterval(id)
  }, [displayImages.length])

  const pricingOverride = cmsPricing ?? getProductPricingOverride(slug)
  const isPdProductPage = getPdProductConfig(slug) !== null
  const shopifyPrice = selectedVariant?.price ?? product?.price ?? 0
  const currentPrice = pricingOverride?.salePrice
    ?? (isJuneTransformPage ? Math.max(0, shopifyPrice - 250) : shopifyPrice)
  const originalPrice =
    pricingOverride?.regularPrice ?? selectedVariant?.compareAtPrice ?? product?.comparePrice ?? shopifyPrice
  const save = Math.max(0, originalPrice - currentPrice)
  const savePct = originalPrice > 0 ? Math.round((save / originalPrice) * 100) : 0
  const isAvailable = selectedVariant?.available ?? product?.available ?? false
  const displayRating =
    reviewRating && reviewRating.totalCount > 0 ? reviewRating.averageRating : getProductRatingBySlug(slug)
  const displayReviewCount = reviewRating?.totalCount ?? 0

  useEffect(() => {
    if (!product) return
    trackViewContent({
      contentName: product.title,
      contentIds: [product.productId, product.id, selectedVariant?.gid, selectedVariant?.id],
      value: currentPrice,
      quantity: 1,
    })
  }, [product?.id, product?.productId, product?.title, selectedVariant?.id, selectedVariant?.gid, currentPrice])

  useEffect(() => {
    if (!onJuneCampaignPage) return
    activateCampaign(
      {
        slug: 'june-transform',
        discountType: 'fixed',
        discountValue: 250,
        expiresAt: '2026-12-31T23:59:59Z',
        applicableProducts: ['transformation-pack'],
      },
      { persist: false }
    )
  }, [onJuneCampaignPage, activateCampaign])

  const handleAddToCart = () => {
    if (!product || !selectedVariant) return
    const compareAt = selectedVariant.compareAtPrice ?? product.comparePrice ?? null
    for (let i = 0; i < quantity; i++) {
      addItem({
        id: selectedVariant.id || product.id,
        variantId: getShopifyVariantId(selectedVariant.gid || selectedVariant.id),
        title: product.title,
        price: currentPrice,
        compareAtPrice: compareAt != null && compareAt > currentPrice ? compareAt : undefined,
        image: isStarterPackHandle(slug) ? STARTER_PACK_HERO_IMAGE : product.image,
        handle: slug,
        variant: selectedVariant.name,
      })
    }
    trackAddToCart({
      contentName: product.title,
      contentIds: [product.productId, product.id, selectedVariant.gid, selectedVariant.id],
      value: currentPrice * quantity,
      quantity,
    })
  }

  const handleBuyNow = () => {
    if (!product || !selectedVariant || isCheckingOut || !isAvailable) return
    const campaignApplies = shouldAutoApplyCampaign(activeCampaign, {
      productHandle: slug,
      onCampaignPage: onJuneCampaignPage,
    })
    const variant = selectedVariant
    const currentProduct = product
    const currentQuantity = quantity
    const discountCode = campaignApplies
      ? undefined
      : pricingOverride?.discountCode ||
        (slug === 'starter-pack' && currentQuantity >= STARTER_COMBO_MIN_QTY ? 'FITCOMBO' : undefined)

    void requireVerifiedPhone({
      orderLabel: currentProduct.title,
      orderTotal: currentPrice * currentQuantity,
      onVerified: async (token, phoneDigits) => {
        setIsCheckingOut(true)
        try {
          const response = await fetch('/api/checkout/create', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              ...(token ? { Authorization: `Bearer ${token}` } : {}),
            },
            body: JSON.stringify({
              items: [
                {
                  id: getShopifyVariantId(variant.gid || variant.id),
                  quantity: currentQuantity,
                  flavor: variant.name,
                },
              ],
              ...(campaignApplies && activeCampaign
                ? { campaignSlug: activeCampaign.slug, fromCampaignPage: true }
                : {}),
              ...(discountCode ? { discountCode } : {}),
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
                contentName: currentProduct.title,
                contentIds: [currentProduct.productId, currentProduct.id, variant.gid, variant.id],
                value: currentPrice * currentQuantity,
                quantity: currentQuantity,
              },
            ],
            currentPrice * currentQuantity
          )
          window.location.href = data.checkoutUrl
        } catch (err) {
          setIsCheckingOut(false)
          throw err
        }
      },
    })
  }

  useEffect(() => {
    const el = buyNowRef.current
    if (!el) return
    const observer = new IntersectionObserver(
      ([entry]) => setShowStickyCtas(!entry.isIntersecting),
      { threshold: 0.15 }
    )
    observer.observe(el)
    return () => observer.disconnect()
  }, [product, loading])

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center" style={{ background: CREAM }}>
        <div className="h-10 w-10 animate-spin rounded-full border-2" style={{ borderColor: GOLD, borderTopColor: NAVY }} />
      </div>
    )
  }

  if (error || !product) {
    return (
      <div className="flex min-h-[50vh] flex-col items-center justify-center gap-4 px-6" style={{ background: CREAM }}>
        <p className="text-[#122232]/70">{error || 'Product not found'}</p>
        <Link href="/products" className="text-sm underline" style={{ color: NAVY }}>
          Back to products
        </Link>
      </div>
    )
  }

  return (
    <div
      className="min-h-screen overflow-x-hidden pb-24 pt-[5.5rem] font-sans"
      style={{ background: CREAM, color: NAVY }}
    >
      <section className="mx-auto max-w-[1600px] px-4 pb-8 pt-3 lg:px-8 lg:pb-10 lg:pt-6">
        <div className="flex flex-col lg:flex-row lg:items-start">
        <div className="w-full pb-8 lg:sticky lg:top-[5.5rem] lg:w-1/2 lg:self-start lg:bg-[#F6F3EC] lg:pr-6 lg:pb-4">
          <div className="relative w-full overflow-hidden rounded-xl" style={{ background: CREAM }}>
            <div className="relative aspect-square w-full">
              <SlidingImageGallery
                images={displayImages}
                index={selectedImageIndex}
                alt={C.name}
                frameClassName="bg-[#F6F3EC]"
              />
            </div>
          </div>
          {displayImages.length > 1 && (
            <div className="mt-3 flex w-full justify-center gap-1.5 sm:gap-2">
              {displayImages.map((image, index) => (
                <button
                  key={`${image}-${index}`}
                  type="button"
                  onClick={() => setSelectedImageIndex(index)}
                  className="relative aspect-square min-w-0 flex-1 overflow-hidden rounded-lg border-2"
                  style={{ borderColor: selectedImageIndex === index ? NAVY : 'transparent' }}
                  aria-label={`View image ${index + 1}`}
                  aria-current={selectedImageIndex === index}
                >
                  <Image src={image} alt="" fill sizes="72px" className="object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="mt-6 flex min-w-0 w-full flex-col overflow-x-hidden pb-4 lg:mt-0 lg:max-h-[calc(100vh-5.5rem)] lg:w-1/2 lg:overflow-y-auto lg:overscroll-y-auto lg:pl-6 lg:pr-3 lg:pb-6 lg:[scrollbar-gutter:stable] lg:[scrollbar-width:thin] lg:[scrollbar-color:rgba(18,34,50,0.45)_transparent] lg:[&::-webkit-scrollbar]:w-2 lg:[&::-webkit-scrollbar-thumb]:rounded-full lg:[&::-webkit-scrollbar-thumb]:bg-[#122232]/40 lg:[&::-webkit-scrollbar-track]:bg-transparent">
          <div className="flex items-start justify-between gap-3">
            <p className="text-[11px] font-semibold uppercase tracking-[0.16em]" style={{ color: GOLD }}>
              {C.eyebrow}
            </p>
            <WishlistButton
              item={{
                handle: slug,
                title: product.title,
                price: currentPrice,
                image: product.image,
                productId: product.productId,
                variantId: selectedVariant?.id || product.id,
              }}
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[#122232]/15 text-[#C45C5C]"
            />
          </div>
          <h1 className="mt-1.5 text-2xl font-semibold leading-tight tracking-tight md:text-[2rem]">{C.name}</h1>
          <p className="mt-1.5 text-sm text-[#122232]/70">{C.tagline}</p>

          <a href="#reviews" className="mt-3 flex items-center gap-2">
            <div className="flex" style={{ color: GOLD }}>
              {Array.from({ length: 5 }).map((_, i) => (
                <Star key={i} className={`h-4 w-4 ${i < Math.round(displayRating) ? 'fill-current' : ''}`} />
              ))}
            </div>
            <span className="text-sm text-[#122232]/60">
              {displayRating.toFixed(1)}
              {displayReviewCount > 0 ? ` · ${displayReviewCount} reviews` : ' · Read & write reviews'}
            </span>
          </a>

          <div className="mt-3 flex flex-wrap items-end gap-2.5">
            <span className="text-2xl font-semibold tracking-tight">₹{formatInr(currentPrice)}</span>
            {save > 0 && (
              <>
                <span className="text-base text-[#122232]/40 line-through">₹{formatInr(originalPrice)}</span>
                <span className="rounded-full px-2.5 py-0.5 text-xs font-semibold text-white" style={{ background: '#187254' }}>
                  Save {savePct}%
                </span>
              </>
            )}
          </div>
          <p className="mt-1 text-xs uppercase tracking-wider text-[#122232]/45">
            Inclusive of taxes · {C.servings}
          </p>
          {cmsPricing ? (
            <p className="mt-2 text-[11px] font-semibold" style={{ color: '#187254' }}>
              {campaignBadge || 'Exclusive campaign offer'}
              {pricingOverride?.discountPercent
                ? ` — ${pricingOverride.discountPercent}% off`
                : ''}
            </p>
          ) : isPdProductPage && pricingOverride?.discountCode ? (
            <p className="mt-2 text-[11px] font-semibold" style={{ color: '#187254' }}>
              Prepaid {pricingOverride.discountPercent}% discount applied — ₹{formatInr(pricingOverride.salePrice)}
            </p>
          ) : isLinkDiscountProduct(slug) && pricingOverride ? (
            <p className="mt-2 text-[11px] font-semibold" style={{ color: '#187254' }}>
              Exclusive offer price — ₹{formatInr(pricingOverride.salePrice)}
            </p>
          ) : isJuneTransformPage ? (
            <p className="mt-2 text-[11px] font-semibold" style={{ color: '#187254' }}>
              ₹250 offer discount applied
            </p>
          ) : isIsolatedPurchasePage ? (
            <p className="mt-2 text-[11px] font-semibold uppercase tracking-wider" style={{ color: '#187254' }}>
              Exclusive offer
            </p>
          ) : null}

          <div className="mt-4">
            <AssortedFlavourChips />
          </div>

          {product.variants.length > 1 && (
            <div className="mt-4">
              <p className="mb-2 text-[11px] font-semibold uppercase tracking-[0.16em]">Option</p>
              <div className="flex flex-wrap gap-2">
                {product.variants.map((v) => {
                  const on = selectedVariant?.id === v.id
                  return (
                    <button
                      key={v.id}
                      type="button"
                      disabled={!v.available}
                      onClick={() => setSelectedVariant(v)}
                      className="rounded-full border px-4 py-2 text-sm transition-colors disabled:opacity-40"
                      style={{
                        borderColor: on ? NAVY : 'rgba(18,34,50,0.2)',
                        background: on ? NAVY : 'transparent',
                        color: on ? CREAM : NAVY,
                      }}
                    >
                      {v.name}
                    </button>
                  )
                })}
              </div>
            </div>
          )}

          <div className="mt-4 flex items-center gap-3">
            <div className="flex items-center rounded-full border border-[#122232]/20">
              <button
                type="button"
                className="px-3 py-2"
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                aria-label="Decrease"
              >
                <Minus className="h-4 w-4" />
              </button>
              <span className="min-w-[2ch] text-center text-sm">{quantity}</span>
              <button type="button" className="px-3 py-2" onClick={() => setQuantity((q) => q + 1)} aria-label="Increase">
                <Plus className="h-4 w-4" />
              </button>
            </div>
            <div className="flex min-w-0 flex-1 items-center gap-2">
              <span className="hidden shrink-0 text-xs text-[#122232]/55 sm:inline">We accept:</span>
              <PaymentIcons iconClassName="h-6 w-9 flex-shrink-0 object-contain" />
            </div>
          </div>

          <div ref={buyNowRef} className="mt-4 flex flex-col gap-2.5 sm:flex-row">
            <button
              type="button"
              onClick={handleAddToCart}
              disabled={!isAvailable}
              className="flex flex-1 items-center justify-center gap-2 rounded-full py-3.5 text-sm font-semibold uppercase tracking-wider text-white disabled:opacity-50"
              style={{ background: NAVY }}
            >
              <ShoppingCart className="h-4 w-4" />
              {isAvailable ? 'Add to cart' : 'Out of stock'}
            </button>
            <button
              type="button"
              onClick={handleBuyNow}
              disabled={!isAvailable || isCheckingOut}
              className="flex flex-1 items-center justify-center rounded-full py-3.5 text-sm font-semibold uppercase tracking-wider disabled:opacity-60"
              style={{ background: GOLD, color: NAVY }}
            >
              {isCheckingOut ? 'Redirecting to Checkout...' : isAvailable ? 'Buy now' : 'Out of stock'}
            </button>
          </div>
          <p className="mt-3 text-center text-xs text-[#122232]/50">Free delivery · COD available · Easy returns</p>

          <ul className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-3">
            {C.claims.map((claim) => (
              <li
                key={claim}
                className="rounded-full border border-[#C4A574]/50 bg-white/70 px-3 py-2 text-center text-[11px] font-medium tracking-wide"
              >
                {claim}
              </li>
            ))}
          </ul>

          <p className="mt-4 text-sm leading-relaxed text-[#122232]/75">{C.intro}</p>

          <div className="-mx-4 mt-5 sm:-mx-0 lg:mx-0">
            <ResultsTimeline compact />
          </div>
        </div>
        </div>
      </section>

      <section className="text-white" style={{ background: NAVY }}>
        <div className="mx-auto grid max-w-[1600px] grid-cols-2 gap-x-2 gap-y-3 px-3 py-4 sm:gap-x-4 sm:px-4 md:grid-cols-4 md:gap-4 md:py-5 lg:px-8">
          {C.trust.map((item, i) => {
            const Icon = [Award, ShieldCheck, Star, Truck][i] ?? Award
            return (
              <div key={item.label} className="flex items-center gap-1.5 sm:gap-2 md:gap-3">
                <Icon className="h-3.5 w-3.5 shrink-0 sm:h-4 sm:w-4 md:h-5 md:w-5" style={{ color: GOLD }} />
                <span className="whitespace-nowrap text-[10px] leading-none tracking-tight min-[380px]:text-[11px] sm:text-sm">
                  {item.label}
                </span>
              </div>
            )
          })}
        </div>
      </section>

      <ReelsSection
        className="bg-[#F6EFE4] pb-4 pt-5 md:pb-5 md:pt-6 lg:pb-6 lg:pt-8"
        edgeFromClassName="from-[#F6EFE4]"
      />
      <OfferBenefitsSection />

      <ProductReviewsSection productSlug={contentSlug} productTitle={product.title} />

      <section className="mx-auto max-w-3xl px-4 py-10 md:py-12 lg:px-8">
        <p className="text-[11px] font-semibold uppercase tracking-[0.16em]" style={{ color: GOLD }}>
          Why this pack
        </p>
        <h2 className="mt-1.5 text-xl font-semibold tracking-tight md:text-2xl">{C.story.title}</h2>
        {C.story.body.map((p) => (
          <p key={p} className="mt-3 text-sm leading-relaxed text-[#122232]/75">
            {p}
          </p>
        ))}
      </section>

      <section className="bg-white">
        <div className="mx-auto max-w-3xl px-4 py-10 md:py-12 lg:px-8">
          <p className="text-[11px] font-semibold uppercase tracking-[0.16em]" style={{ color: GOLD }}>
            Over time
          </p>
          <h2 className="mt-1.5 text-xl font-semibold tracking-tight md:text-2xl">{C.duration.title}</h2>
          {C.duration.body.map((p) => (
            <p key={p} className="mt-3 text-sm leading-relaxed text-[#122232]/75">
              {p}
            </p>
          ))}
        </div>
      </section>

      {C.band ? (
        <section className="mx-auto max-w-3xl px-4 py-10 md:py-12 lg:px-8">
          <p className="text-[11px] font-semibold uppercase tracking-[0.16em]" style={{ color: GOLD }}>
            FYBER + LYTE
          </p>
          <h2 className="mt-1.5 text-xl font-semibold tracking-tight md:text-2xl">{C.band.title}</h2>
          {C.band.body.map((p) => (
            <p key={p} className="mt-3 text-sm leading-relaxed text-[#122232]/75">
              {p}
            </p>
          ))}
        </section>
      ) : null}

      <section className="bg-white">
        <div className="mx-auto max-w-[1600px] px-4 py-10 md:py-12 lg:px-8">
          <p className="text-[11px] font-semibold uppercase tracking-[0.16em]" style={{ color: GOLD }}>
            Inside each sachet
          </p>
          <h2 className="mt-1.5 text-xl font-semibold tracking-tight md:text-2xl">Key ingredients</h2>
          <div className="mt-6 grid gap-4 sm:grid-cols-2">
            {C.ingredients.map((ing) => (
              <article key={ing.name} className="rounded-xl border border-[#122232]/10 p-5" style={{ background: CREAM }}>
                <h3 className="text-base font-semibold">{ing.name}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-[#122232]/70">{ing.body}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="text-white" style={{ background: NAVY }}>
        <div className="mx-auto max-w-[1600px] px-4 py-10 md:py-12 lg:px-8">
          <p className="text-[11px] font-semibold uppercase tracking-[0.16em]" style={{ color: GOLD }}>
            The science, simply
          </p>
          <h2 className="mt-1.5 text-xl font-semibold tracking-tight md:text-2xl">How FYBER supports you</h2>
          <div className="mt-6 grid gap-6 md:grid-cols-3">
            {C.science.map((s) => (
              <article key={s.title}>
                <h3 className="text-base font-semibold" style={{ color: GOLD }}>
                  {s.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-white/75">{s.body}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-[1600px] px-4 py-10 md:py-12 lg:px-8">
        <h2 className="text-xl font-semibold tracking-tight md:text-2xl">Who it is for</h2>
        <ul className="mt-5 grid gap-2.5 sm:grid-cols-2">
          {C.suitedFor.map((line) => (
            <li key={line} className="flex items-start gap-3 rounded-xl bg-white px-4 py-3 text-sm leading-relaxed">
              <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full" style={{ background: GOLD }} />
              {line}
            </li>
          ))}
        </ul>
      </section>

      <EnergyResetSection />

      <ProductFaqSection productFaqs={C.faqs} />

      <section className="px-4 pb-8 lg:px-8">
        <div
          className="mx-auto flex max-w-[1600px] flex-col items-start justify-between gap-4 rounded-xl px-5 py-6 text-white md:flex-row md:items-center"
          style={{ background: NAVY }}
        >
          <div>
            <p className="text-xl font-semibold tracking-tight">Start the {C.eyebrow}</p>
            <p className="mt-1 text-sm text-white/70">
              {C.navLabel} · ₹{formatInr(currentPrice)}
            </p>
          </div>
          <button
            type="button"
            onClick={handleBuyNow}
            disabled={!isAvailable || isCheckingOut}
            className="rounded-full px-8 py-3 text-sm font-semibold uppercase tracking-wider disabled:opacity-50"
            style={{ background: GOLD, color: NAVY }}
          >
            Order now
          </button>
        </div>
      </section>

      {showStickyCtas ? (
        <div
          data-site-sticky-cta
          className="fixed bottom-0 left-0 right-0 z-50 border-t border-[#122232]/10 bg-white px-4 py-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] shadow-[0_-8px_24px_rgba(18,34,50,0.08)]"
        >
          <div className="mx-auto flex max-w-7xl items-center justify-between gap-4">
            <div className="hidden min-w-0 md:block">
              <p className="truncate text-sm font-semibold tracking-tight" style={{ color: NAVY }}>
                {C.name}
              </p>
              <p className="mt-0.5 flex items-baseline gap-2">
                <span className="text-lg font-semibold" style={{ color: NAVY }}>
                  ₹{formatInr(currentPrice)}
                </span>
                {save > 0 ? (
                  <>
                    <span className="text-sm text-[#122232]/40 line-through">₹{formatInr(originalPrice)}</span>
                    <span className="text-xs font-semibold" style={{ color: '#187254' }}>
                      Save {savePct}%
                    </span>
                  </>
                ) : null}
              </p>
            </div>
            <div className="grid w-full grid-cols-2 gap-2.5 md:w-auto md:min-w-[22rem]">
              <button
                type="button"
                onClick={handleAddToCart}
                disabled={!isAvailable}
                className="flex h-12 items-center justify-center gap-2 rounded-full px-4 text-sm font-semibold uppercase tracking-wider text-white disabled:opacity-50"
                style={{ background: NAVY }}
              >
                <ShoppingCart className="h-4 w-4" />
                {isAvailable ? 'Add to cart' : 'Out of stock'}
              </button>
              <button
                type="button"
                onClick={handleBuyNow}
                disabled={!isAvailable || isCheckingOut}
                className="flex h-12 items-center justify-center rounded-full px-4 text-sm font-semibold uppercase tracking-wider disabled:opacity-60"
                style={{ background: GOLD, color: NAVY }}
              >
                {isCheckingOut ? 'Redirecting...' : isAvailable ? 'Buy now' : 'Out of stock'}
              </button>
            </div>
          </div>
        </div>
      ) : null}
      {checkoutOtpModal}
    </div>
  )
}
