'use client'

import { useState, useEffect, useRef } from 'react'
import {
  ChevronLeft,
  ChevronRight,
  Plus,
  Minus,
  Star,
  ShieldCheck,
  Truck,
  Gift,
  ShoppingCart,
  ArrowRight,
  RotateCcw,
  Users,
} from 'lucide-react'
import dynamic from 'next/dynamic'
import Image from 'next/image'
import { shopifyDisplayUrl } from '@/lib/shopify-image'
import PackageDurationSelector, {
  PackageOption,
} from '@/components/PackageDurationSelector'
import {
  STARTER_PACK_HERO_IMAGE,
  withStarterPackHero,
} from '@/lib/starter-pack-hero'
import { trackInitiateCheckout, trackViewContent } from '@/lib/meta-pixel'
import { openAiCheckoutFields } from '@/lib/openai-pixel'
import { launchGokwikCheckout } from '@/lib/gokwik'
import SlidingImageGallery from '@/components/SlidingImageGallery'
import MoneyBackGuarantee from '@/components/sections/MoneyBackGuarantee'
import ResultsTimeline from '@/components/sections/ResultsTimeline'
import OfferBenefitsSection from '@/components/sections/OfferBenefitsSection'
import ReelsSection from '@/components/sections/ReelsSection'
import AssortedFlavourChips from '@/components/AssortedFlavourChips'
import PaymentIcons from '@/components/PaymentIcons'
import { FyberWordmark } from '@/components/FyberWordmark'
import { formatInr } from '@/lib/utils'
import { useComboCelebrationTrigger } from '@/hooks/useComboCelebrationTrigger'

const ProductPageLowerSections = dynamic(
  () => import('@/components/sections/ProductPageLowerSections'),
  { ssr: false }
)

export const SPECIAL_OFFER_PACKAGES: PackageOption[] = [
  {
    id: 'starter',
    name: 'Starter Pack',
    duration: '7 Days',
    badge: 'GREAT FOR STARTERS',
    badgeBg: '#1a1a1a',
    badgeTextColor: '#ffffff',
    servings: '7 Sachets',
    flavour: 'Assorted Flavours',
    price: 699,
    comparePrice: 999,
    handle: 'starter-pack',
    variantId: '67627887427859',
    shopifyId: 'gid://shopify/ProductVariant/67627887427859',
    image: STARTER_PACK_HERO_IMAGE,
    images: [
      STARTER_PACK_HERO_IMAGE,
      '/specialOfferCarousel/WhatsApp_Image_2026-05-06_at_07.10.16.webp',
      '/specialOfferCarousel/WhatsApp_Image_2026-05-06_at_07.10.18_1.webp',
      '/specialOfferCarousel/WhatsApp_Image_2026-05-06_at_07.10.16_1.webp',
      '/specialOfferCarousel/WhatsApp_Image_2026-05-06_at_07.10.18_2.webp',
      '/specialOfferCarousel/WhatsApp_Image_2026-05-06_at_07.10.18.webp',
      '/specialOfferCarousel/WhatsApp_Image_2026-05-06_at_07.10.17.webp',
      '/specialOfferCarousel/WhatsApp_Image_2026-05-06_at_07.10.17_1.webp',
      '/specialOfferCarousel/WhatsApp_Image_2026-05-06_at_07.10.19.webp',
      '/specialOfferCarousel/WhatsApp_Image_2026-04-16_at_17.17.45.webp',
      '/specialOfferCarousel/WhatsApp_Image_2026-04-16_at_17.17.46.webp',
    ],
    description:
      'The 7-sachet FYBER Starter Pack is designed for first-time users looking to experience natural craving suppression, better fat metabolism, and sustained daily energy.',
  },
  {
    id: 'transformation',
    name: 'Transformation Pack',
    duration: '30 Days',
    badge: 'MOST POPULAR',
    badgeBg: 'linear-gradient(90deg, #f0cf82, #d9a84e)',
    badgeTextColor: '#3b2a0e',
    servings: '30 Sachets',
    flavour: 'Assorted Flavours',
    price: 2249,
    comparePrice: 2999,
    handle: 'transformation-pack',
    variantId: '54312470806803',
    shopifyId: 'gid://shopify/ProductVariant/54312470806803',
    flavours: [
      { name: 'Assorted', variantId: '68100027515155', mark: '✨' },
      { name: 'Watermelon', variantId: '54312470872339', mark: '🍉' },
      { name: 'Lime & Lemon', variantId: '54312470839571', mark: '🍋' },
      { name: 'Unflavoured', variantId: '54312470806803', mark: '💧' },
    ],
    image: '/specialOfferCarousel/A_30Days_-02.webp',
    images: [
      '/specialOfferCarousel/notice-your-weight-changing.webp',
      '/specialOfferCarousel/A_30Days_-02.webp',
      '/specialOfferCarousel/A_30Days_-03.webp',
      '/specialOfferCarousel/A_30Days_-04.webp',
      '/specialOfferCarousel/A_30Days_-05.webp',
      '/specialOfferCarousel/A_30Days_-06.webp',
      '/specialOfferCarousel/A_30Days_-07.webp',
      '/specialOfferCarousel/A_30Days_-08.webp',
      '/specialOfferCarousel/A_30Days_-09.webp',
      '/specialOfferCarousel/A_30Days_-10.webp',
      '/specialOfferCarousel/A_30Days_-11.webp',
    ],
    description:
      'Start your wellness journey with the FYBER Transformation Pack, featuring 30 convenient sachets in assorted flavours. Formulated with natural prebiotic fiber and probiotics, it supports appetite control and gut health.',
  },
  {
    id: 'ultimate',
    name: 'Ultimate Pack',
    duration: '90 Days',
    badge: 'FREE FITBAND',
    badgeBg: 'linear-gradient(90deg, #2b5844, #1f4031)',
    badgeTextColor: '#ffffff',
    servings: '90 Sachets + Free LYTE Band',
    includes: 'Free LYTE Smart Band Included',
    flavour: 'Assorted Flavours',
    price: 5999,
    comparePrice: 7999,
    handle: 'ultimate-pack',
    variantId: '67585010434323',
    shopifyId: 'gid://shopify/ProductVariant/67585010434323',
    flavours: [
      { name: 'Watermelon', variantId: '67585010499859', mark: '🍉' },
      { name: 'Lime & Lemon', variantId: '67585010467091', mark: '🍋' },
      { name: 'Unflavoured', variantId: '67585010434323', mark: '💧' },
    ],
    image: '/specialOfferCarousel/A_90Days_-01_cd556116-aa6c-4c67-9b94-25bb7f34c3d2.webp',
    images: [
      '/specialOfferCarousel/A_90Days_-01_cd556116-aa6c-4c67-9b94-25bb7f34c3d2.webp',
      '/specialOfferCarousel/A_90Days_-02_8772be8e-1f78-4e3d-9483-99ff2df8d3c2.webp',
      '/specialOfferCarousel/A_90Days_-03_3bafc180-2f82-4e5d-8dd0-cf6cbf1bc5cd.webp',
      '/specialOfferCarousel/A_90Days_-04_7cbd92c7-5a41-4cd5-9d24-45648f5ba91d.webp',
      '/specialOfferCarousel/A_90Days_-05_5d360ce6-cd92-4c40-a8ff-ad17b82ae7f0.webp',
      '/specialOfferCarousel/A_90Days_-06_1e40cc52-fc1f-434d-a98d-2ff1977cb502.webp',
      '/specialOfferCarousel/A_90Days_-07_9411fd52-b413-4900-945e-b91c6daa46bf.webp',
      '/specialOfferCarousel/A_90Days_-08_93a07e82-2b8a-41af-b881-93f7b69fe003.webp',
      '/specialOfferCarousel/A_90Days_-09_51f62b25-9d14-4b9e-920b-cadc6722dada.webp',
      '/specialOfferCarousel/A_90Days_-10_991d7916-7de7-498a-a73d-15b40f651345.webp',
    ],
    description:
      'The comprehensive 90-day metabolic transformation pack with 90 sachets in assorted flavours. Includes a complimentary LYTE Smart Fitness Band for continuous habit and progress tracking.',
  },
]

/** Elite Pack: not on /special-offer by default; pages opt in with packageIds. */
export const ELITE_OFFER_PACKAGE: PackageOption = {
  id: 'elite',
  name: 'Elite Pack',
  duration: '120 Days',
  badge: 'BEST VALUE',
  badgeBg: 'linear-gradient(90deg, #2b5844, #1f4031)',
  badgeTextColor: '#ffffff',
  servings: '120 Sachets',
  flavour: 'Assorted Flavours',
  price: 5999,
  comparePrice: 8999,
  handle: 'elite-pack',
  variantId: '54391987306771',
  shopifyId: 'gid://shopify/ProductVariant/54391987306771',
  flavours: [
    { name: 'Assorted', variantId: '69045879570707', mark: '✨' },
    { name: 'Watermelon', variantId: '54391987372307', mark: '🍉' },
    { name: 'Lime & Lemon', variantId: '54391987339539', mark: '🍋' },
    { name: 'Unflavoured', variantId: '54391987306771', mark: '💧' },
  ],
  image: 'https://cdn.shopify.com/s/files/1/0959/3680/7187/files/120_1.png?v=1796898810',
  images: [
      'https://cdn.shopify.com/s/files/1/0959/3680/7187/files/120_1.png?v=1796898810',
      'https://cdn.shopify.com/s/files/1/0959/3680/7187/files/WhatsApp_Image_2026-12-18_at_5.29.19_PM.jpg?v=1797595194',
      'https://cdn.shopify.com/s/files/1/0959/3680/7187/files/WhatsApp_Image_2026-12-18_at_5.26.01_PM-2.jpg?v=1797595065',
      'https://cdn.shopify.com/s/files/1/0959/3680/7187/files/WhatsApp_Image_2026-12-18_at_5.26.01_PM.jpg?v=1797595065',
      'https://cdn.shopify.com/s/files/1/0959/3680/7187/files/WhatsApp_Image_2026-12-18_at_5.40.06_PM.jpg?v=1797595842',
      'https://cdn.shopify.com/s/files/1/0959/3680/7187/files/MacBook_Pro_16__-_7-2_1.png?v=1796898737',
      'https://cdn.shopify.com/s/files/1/0959/3680/7187/files/Frame_3.png?v=1796898488',
      'https://cdn.shopify.com/s/files/1/0959/3680/7187/files/MacBook_Pro_16__-_6.png?v=1796898490',
      'https://cdn.shopify.com/s/files/1/0959/3680/7187/files/MacBook_Pro_16__-_16.png?v=1796898490',
      'https://cdn.shopify.com/s/files/1/0959/3680/7187/files/Frame_4_ac52352d-af8e-4685-acb3-997975ea5de9.png?v=1796899157',
  ],
  description:
    'Four months of FYBER: 120 sachets in assorted flavours, so the daily ritual never breaks. The best per-sachet value for customers ready to make FYBER part of their routine.',
}

const ALL_OFFER_PACKAGES: PackageOption[] = [...SPECIAL_OFFER_PACKAGES, ELITE_OFFER_PACKAGE]

/**
 * Pre-discounted pages show the offer price directly (no coupon to apply) and
 * send the matching Shopify code at checkout. Both codes take the amount off
 * each pack and can be reused, so the shown price always matches checkout:
 *   Transformation ₹2,249 − SUPER250 = ₹1,999 · Elite ₹5,999 − ELITE1000 = ₹4,999
 */
const PREDISCOUNT: Partial<Record<PackageOption['id'], { code: string; amount: number }>> = {
  transformation: { code: 'SUPER250', amount: 250 },
  elite: { code: 'ELITE1000', amount: 1000 },
}

const PACK_STORIES: Record<
  string,
  { eyebrow: string; title: string; body: string[]; highlights: string[] }
> = {
  starter: {
    eyebrow: 'About this pack',
    title: 'Your first 7 days with FYBER',
    body: [
      'The Starter Pack is made for first-time users who want to feel quieter cravings, lighter mornings, and steadier energy — without stimulants or complicated routines.',
      'Mix one sachet in water and drink it 60 minutes before a meal. FYBER forms a gentle gel, supports natural GLP-1 satiety, and helps you stop eating when you are full.',
    ],
    highlights: ['7 sachets · 7 days', 'Assorted flavours', 'No stimulants'],
  },
  transformation: {
    eyebrow: 'About this pack',
    title: '30 days to make the ritual stick',
    body: [
      'The Transformation Pack is the most-loved way to run FYBER every day: 30 sachets in assorted flavours, built around patented fibre and LEAN-X® metabolic support.',
      'Take it consistently before lunch or dinner. Fullness arrives earlier, late-night snacking gets easier to skip, and the habit has time to settle.',
    ],
    highlights: ['30 sachets · 30 days', 'Assorted flavours', 'Daily ritual'],
  },
  ultimate: {
    eyebrow: 'About this pack',
    title: '90 days, plus a LYTE Fitband',
    body: [
      'The Ultimate Pack is the full metabolic reset: 90 sachets in assorted flavours, so the ritual lasts long enough to change how you eat.',
      'A complimentary LYTE Smart Band is included for habit and progress tracking — so you can see the days you showed up, not just feel them.',
    ],
    highlights: ['90 sachets · 90 days', 'Free LYTE Fitband', 'Assorted flavours'],
  },
  elite: {
    eyebrow: 'About this pack',
    title: '120 days, so the ritual never breaks',
    body: [
      'The Elite Pack is four months of FYBER: 120 sachets in assorted flavours, for customers who already feel the difference and want to keep going without a reorder gap.',
      'Mix one sachet in water 20–30 minutes before your biggest meal. Over 120 days, steadier appetite and better eating habits have time to become your normal.',
    ],
    highlights: ['120 sachets · 120 days', 'Best per-sachet value', 'Assorted flavours'],
  },
}

const STARTER_COMBO_CODE = 'FITCOMBO'
const STARTER_COMBO_MIN_QTY = 2
const STARTER_COMBO_PERCENT = 5
const ULTIMATE_COMBO_CODE = 'FYBER1000'
const ULTIMATE_COMBO_MIN_QTY = 1
const ULTIMATE_COMBO_AMOUNT = 1000
const TRANSFORM_COMBO_CODE = 'SUPER250'
const TRANSFORM_COMBO_QTY = 1
const TRANSFORM_COMBO_AMOUNT = 250
const ELITE_COMBO_CODE = 'ELITE1000' // Shopify: ₹1,000 off Elite Pack, once per customer
const ELITE_COMBO_MIN_QTY = 1
const ELITE_COMBO_AMOUNT = 1000

function specialOfferDiscountCode(packId: string, quantity: number) {
  if (packId === 'starter' && quantity >= STARTER_COMBO_MIN_QTY) return STARTER_COMBO_CODE
  if (packId === 'ultimate' && quantity >= ULTIMATE_COMBO_MIN_QTY) return ULTIMATE_COMBO_CODE
  if (packId === 'transformation' && quantity === TRANSFORM_COMBO_QTY) return TRANSFORM_COMBO_CODE
  if (packId === 'elite' && quantity >= ELITE_COMBO_MIN_QTY) return ELITE_COMBO_CODE
  return undefined
}

function BenefitIcon({
  name,
  className,
}: {
  name: 'digestion' | 'weight' | 'full' | 'research'
  className?: string
}) {
  const common = {
    viewBox: '0 0 24 24',
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: 1.7,
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const,
    className,
    'aria-hidden': true as const,
  }
  if (name === 'digestion') {
    return (
      <svg {...common}>
        <path d="M8 4c-2.2 0-4 1.8-4 4v1.2c0 1.5.8 2.8 2.1 3.5L8 13.8v2.4c0 1.9 1.6 3.5 3.5 3.5h.2c1.6 0 3-1 3.5-2.5l.4-1.1c.4-1.1 1.4-1.8 2.6-1.8H20" />
        <path d="M16 4c2 0 3.8 1.6 3.9 3.6.1 2.2-1.6 4-3.8 4.2-1.4.1-2.6.8-3.3 2" />
      </svg>
    )
  }
  if (name === 'weight') {
    return (
      <svg {...common}>
        <path d="M7 20h10" />
        <path d="M8.5 20a6.5 6.5 0 1 1 7 0" />
        <circle cx="12" cy="13.2" r="1.2" fill="currentColor" stroke="none" />
        <path d="M12 13.2 14.2 9.8" />
      </svg>
    )
  }
  if (name === 'full') {
    return (
      <svg {...common}>
        <path d="M13 3 5 14h7l-1 7 8-11h-7l1-7Z" />
      </svg>
    )
  }
  return (
    <svg {...common}>
      <path d="M12 20s-6-3.4-6-8.2C6 8.6 8.2 7 10 7c1.1 0 2.1.5 2.7 1.3C13.3 7.5 14.3 7 15.4 7c1.8 0 4 1.6 4 4.8C19.4 16.6 12 20 12 20Z" />
      <path d="M12 8.2C11.2 6.2 9.6 4.6 8 4c.2 2.2 1.5 3.8 4 4.2Z" />
      <path d="M12 8.2C12.8 6.2 14.4 4.6 16 4c-.2 2.2-1.5 3.8-4 4.2Z" />
    </svg>
  )
}

const BENEFIT_STRIP = [
  { icon: 'digestion' as const, label: 'Supports Better Digestion' },
  { icon: 'weight' as const, label: 'Helps Manage Weight' },
  { icon: 'full' as const, label: 'Keeps You Full for Longer' },
  { icon: 'research' as const, label: 'Backed by Research' },
]

function BenefitStrip() {
  return (
    <div className="grid grid-cols-4 rounded-xl bg-[#EAF5EE]">
      {BENEFIT_STRIP.map((item, index) => (
        <div
          key={item.label}
          className={`flex flex-col items-center px-1 py-1.5 text-center sm:px-2 sm:py-3.5 ${
            index > 0 ? 'border-l border-[#C8DFD0]' : ''
          }`}
        >
          <BenefitIcon name={item.icon} className="h-5 w-5 text-[#2F7A4F] sm:h-7 sm:w-7" />
          <p className="mt-1 text-[8px] font-semibold leading-snug text-[#2F7A4F] sm:mt-1.5 sm:text-[11px]">
            {item.label}
          </p>
        </div>
      ))}
    </div>
  )
}

const galleryCache: Record<string, string[]> = {}

/** "7, 30 & 120" from the packs on the page. */
function supplyDaysLabel(packs: PackageOption[]): string {
  const days = packs.map((p) => p.duration.replace(/\s*Days?$/i, ''))
  return days.length > 1 ? `${days.slice(0, -1).join(', ')} & ${days[days.length - 1]}` : days[0] || ''
}

function shopifyGalleryFor(handle: string, urls: string[]): string[] {
  return withStarterPackHero(handle, urls.filter(Boolean), { includeHero: false })
}

export default function SpecialOfferPage({
  initialImages = {},
  initialDescriptions = {},
  lockedPackageId,
  packageIds,
  prediscounted = false,
}: {
  initialImages?: Record<string, string[]>
  initialDescriptions?: Record<string, string>
  lockedPackageId?: PackageOption['id']
  /** Show these packs, in this order (e.g. ['transformation', 'elite']). */
  packageIds?: PackageOption['id'][]
  /** Show the offer price directly (no coupon chip); the code is applied at checkout. */
  prediscounted?: boolean
}) {
  const basePackages = lockedPackageId
    ? ALL_OFFER_PACKAGES.filter((pkg) => pkg.id === lockedPackageId)
    : packageIds
      ? packageIds
          .map((id) => ALL_OFFER_PACKAGES.find((pkg) => pkg.id === id))
          .filter((pkg): pkg is PackageOption => Boolean(pkg))
      : SPECIAL_OFFER_PACKAGES
  const offerPackages = prediscounted
    ? basePackages.map((pkg) => {
        const deal = PREDISCOUNT[pkg.id]
        return deal ? { ...pkg, price: pkg.price - deal.amount } : pkg
      })
    : basePackages
  const defaultPackage =
    offerPackages[0] ?? SPECIAL_OFFER_PACKAGES[0]
  const [selectedPackage, setSelectedPackage] = useState<PackageOption>(defaultPackage)
  const [selectedImageIndex, setSelectedImageIndex] = useState(0)
  const [imageError, setImageError] = useState<Record<string, boolean>>({})
  const [quantity, setQuantity] = useState(1)
  // Chosen flavour per pack (packs without flavours use their single variant).
  const [flavourByPack, setFlavourByPack] = useState<Record<string, string>>({})
  const selectedFlavour =
    selectedPackage.flavours?.find((f) => f.name === flavourByPack[selectedPackage.id]) ??
    selectedPackage.flavours?.[0] ??
    null
  const activeVariantId = selectedFlavour?.variantId ?? selectedPackage.variantId
  const activeVariantGid = `gid://shopify/ProductVariant/${activeVariantId}`
  const activeFlavourName = selectedFlavour?.name ?? 'Assorted Flavours'
  const [couponApplied, setCouponApplied] = useState(false)
  const [isCheckingOut, setIsCheckingOut] = useState(false)
  const [galleryAutoPlay, setGalleryAutoPlay] = useState(true)
  const [shopifyDescriptionHtml, setShopifyDescriptionHtml] = useState<Record<string, string>>(
    () => ({ ...initialDescriptions })
  )
  const [shopifyImagesByHandle, setShopifyImagesByHandle] = useState<Record<string, string[]>>(
    () => ({ ...galleryCache, ...initialImages })
  )
  const heroRef = useRef<HTMLDivElement>(null)
  const buyNowRef = useRef<HTMLButtonElement>(null)
  const [showStickyCtas, setShowStickyCtas] = useState(false)
  const [reviewStats, setReviewStats] = useState<{ averageRating: number; totalCount: number }>({
    averageRating: 4.8,
    totalCount: 0,
  })
  const galleryTouchStartX = useRef<number | null>(null)
  const comboOffer = prediscounted
    ? null
    : selectedPackage.id === 'starter'
      ? {
          code: STARTER_COMBO_CODE,
          minQty: STARTER_COMBO_MIN_QTY,
          prompt: `Buy 2 Packs & Get Extra ${STARTER_COMBO_PERCENT}% OFF`,
          title: `${STARTER_COMBO_PERCENT}% extra off with code ${STARTER_COMBO_CODE} on ${STARTER_COMBO_MIN_QTY} starter packs`,
          detail: `Extra ${STARTER_COMBO_PERCENT}% off on 2 starter packs`,
        }
      : selectedPackage.id === 'ultimate'
        ? {
            code: ULTIMATE_COMBO_CODE,
            minQty: ULTIMATE_COMBO_MIN_QTY,
            prompt: `₹${formatInr(ULTIMATE_COMBO_AMOUNT)} OFF`,
            title: `₹${formatInr(ULTIMATE_COMBO_AMOUNT)} off with code ${ULTIMATE_COMBO_CODE} on 1 Ultimate Pack`,
            detail: `Extra ₹${formatInr(ULTIMATE_COMBO_AMOUNT)} off on 1 Ultimate Pack`,
          }
        : selectedPackage.id === 'elite'
          ? {
              code: ELITE_COMBO_CODE,
              minQty: ELITE_COMBO_MIN_QTY,
              prompt: `₹${formatInr(ELITE_COMBO_AMOUNT)} OFF`,
              title: `₹${formatInr(ELITE_COMBO_AMOUNT)} off with code ${ELITE_COMBO_CODE} on 1 Elite Pack`,
              detail: `Extra ₹${formatInr(ELITE_COMBO_AMOUNT)} off on 1 Elite Pack`,
            }
        : selectedPackage.id === 'transformation'
          ? {
              code: TRANSFORM_COMBO_CODE,
              minQty: TRANSFORM_COMBO_QTY,
              maxQty: TRANSFORM_COMBO_QTY,
              prompt: `₹${formatInr(TRANSFORM_COMBO_AMOUNT)} OFF`,
              title: `₹${formatInr(TRANSFORM_COMBO_AMOUNT)} off with code ${TRANSFORM_COMBO_CODE} on 1 Transformation Pack`,
              detail: `Extra ₹${formatInr(TRANSFORM_COMBO_AMOUNT)} off on 1 Transformation Pack`,
            }
          : null
  const comboMaxQty =
    comboOffer && 'maxQty' in comboOffer && typeof comboOffer.maxQty === 'number'
      ? comboOffer.maxQty
      : Number.POSITIVE_INFINITY
  const comboEligible = Boolean(
    comboOffer && quantity >= comboOffer.minQty && quantity <= comboMaxQty
  )
  const lineTotal = selectedPackage.price * quantity
  const discountActive = comboEligible && couponApplied
  const discountAmount = !discountActive
    ? 0
    : selectedPackage.id === 'ultimate'
      ? Math.min(ULTIMATE_COMBO_AMOUNT, lineTotal)
      : selectedPackage.id === 'elite'
        ? Math.min(ELITE_COMBO_AMOUNT, lineTotal)
      : selectedPackage.id === 'transformation'
        ? Math.min(TRANSFORM_COMBO_AMOUNT, lineTotal)
        : Math.round((lineTotal * STARTER_COMBO_PERCENT) / 100)
  const payable = lineTotal - discountAmount
  useComboCelebrationTrigger(
    discountActive,
    comboOffer ? { code: comboOffer.code, detail: comboOffer.detail } : undefined
  )

  useEffect(() => {
    if (!comboEligible) setCouponApplied(false)
  }, [comboEligible])

  useEffect(() => {
    let cancelled = false
    fetch(`/api/products/${encodeURIComponent(selectedPackage.handle)}/reviews`, {
      cache: 'no-store',
    })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (cancelled || !data) return
        const totalCount = typeof data.totalCount === 'number' ? data.totalCount : 0
        const averageRating =
          typeof data.averageRating === 'number' && totalCount > 0 ? data.averageRating : 4.8
        setReviewStats({ averageRating, totalCount })
      })
      .catch(() => null)
    return () => {
      cancelled = true
    }
  }, [selectedPackage.handle])

  // The page already includes the Shopify galleries. Warm the other packs in the
  // background after the first slide has started, and only hit the network if
  // the server did not send them.
  useEffect(() => {
    const handles = ALL_OFFER_PACKAGES.map((p) => p.handle)

    const warm = (imageMap: Record<string, string[]>) => {
      Object.assign(galleryCache, imageMap)
    }

    if (handles.every((handle) => (shopifyImagesByHandle[handle] || []).length > 0)) {
      warm(shopifyImagesByHandle)
      return
    }

    let cancelled = false
    fetch('/api/shopify/special-offer')
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (cancelled || !data) return
        const imageMap = (data.images || {}) as Record<string, string[]>
        const descriptionMap = (data.descriptions || {}) as Record<string, string>
        if (Object.keys(descriptionMap).length > 0) {
          setShopifyDescriptionHtml((prev) => ({ ...prev, ...descriptionMap }))
        }
        if (Object.keys(imageMap).length > 0) {
          setShopifyImagesByHandle((prev) => ({ ...prev, ...imageMap }))
          warm(imageMap)
        }
      })
      .catch(() => null)
    return () => {
      cancelled = true
    }
  }, [])

  useEffect(() => {
    const el = buyNowRef.current
    if (!el) return
    const observer = new IntersectionObserver(
      ([entry]) => setShowStickyCtas(!entry.isIntersecting),
      { threshold: 0.15 }
    )
    observer.observe(el)
    return () => observer.disconnect()
  }, [])

  const handleSelectPackage = (pkg: PackageOption) => {
    setSelectedPackage(pkg)
    setQuantity(1)
    setCouponApplied(false)
    setSelectedImageIndex(0)
    setImageError({})
    setGalleryAutoPlay(true)
  }

  const images = shopifyGalleryFor(
    selectedPackage.handle,
    (shopifyImagesByHandle[selectedPackage.handle] || []).length > 0
      ? shopifyImagesByHandle[selectedPackage.handle]
      : selectedPackage.images
  )
  const galleryImage = images[0] || selectedPackage.image

  const GALLERY_AUTO_MS = 2000

  useEffect(() => {
    setSelectedImageIndex((prev) =>
      images.length ? Math.min(prev, images.length - 1) : 0
    )
  }, [images.length])

  // Auto-advance 1→2→…→n→1. Each step slides in from the right.
  useEffect(() => {
    if (!galleryAutoPlay || images.length <= 1) return
    const intervalId = window.setInterval(() => {
      setSelectedImageIndex((prev) => (prev + 1) % images.length)
    }, GALLERY_AUTO_MS)
    return () => window.clearInterval(intervalId)
  }, [galleryAutoPlay, selectedPackage.id, images.length])

  useEffect(() => {
    trackViewContent({
      contentName: `FYBER ${selectedPackage.name}`,
      contentIds: [activeVariantGid, activeVariantId],
      value: selectedPackage.price,
      quantity: 1,
    })
  }, [selectedPackage.id, selectedPackage.name, selectedPackage.price, activeVariantGid, activeVariantId])

  const handleBuyNow = () => {
    if (isCheckingOut) return
    const pack = selectedPackage
    const currentQuantity = quantity
    const variantId = activeVariantId
    const variantGid = activeVariantGid
    const flavourName = activeFlavourName
    void (async () => {
      setIsCheckingOut(true)
      try {
        const response = await fetch('/api/checkout/create', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            items: [
              {
                id: variantId,
                quantity: currentQuantity,
                flavor: flavourName,
              },
            ],
            ...(prediscounted && PREDISCOUNT[pack.id]
              ? { discountCode: PREDISCOUNT[pack.id]!.code }
              : couponApplied && specialOfferDiscountCode(pack.id, currentQuantity)
                ? { discountCode: specialOfferDiscountCode(pack.id, currentQuantity) }
                : {}),
            ...openAiCheckoutFields(),
          }),
        })
        const data = await response.json().catch(() => ({}))
        if (!response.ok || (!data.checkoutUrl && !data.cartId)) {
          throw new Error(data.error || 'Failed to start checkout')
        }

        trackInitiateCheckout(
          [
            {
              contentName: `FYBER ${pack.name}`,
              contentIds: [variantGid, variantId],
              value: pack.price * currentQuantity,
              quantity: currentQuantity,
            },
          ],
          pack.price * currentQuantity
        )
        await launchGokwikCheckout({
          cartId: data.cartId,
          checkoutUrl: data.checkoutUrl,
        })
      } catch (error) {
        const message = error instanceof Error ? error.message : 'Failed to start checkout'
        alert(message)
      } finally {
        setIsCheckingOut(false)
      }
    })()
  }

  const goToGalleryImage = (direction: 'next' | 'prev') => {
    if (images.length <= 1) return
    setSelectedImageIndex((prev) =>
      direction === 'next'
        ? (prev + 1) % images.length
        : (prev - 1 + images.length) % images.length
    )
  }

  const gallerySources = images.map((src, imageIndex) =>
    imageError[`${selectedPackage.id}-${imageIndex}`] && images[0] ? images[0] : src
  )

  const renderGallery = () => (
    <SlidingImageGallery
      images={gallerySources}
      index={selectedImageIndex}
      alt={`FYBER ${selectedPackage.name} - Assorted Flavours`}
      padClassName=""
      frameClassName="bg-[#F3EEE6]"
      unoptimized
      sizes="(max-width: 768px) 100vw, 50vw"
      onImageError={(imageIndex) =>
        setImageError((prev) => ({
          ...prev,
          [`${selectedPackage.id}-${imageIndex}`]: true,
        }))
      }
    />
  )

  const handleGalleryPressStart = (clientX: number) => {
    galleryTouchStartX.current = clientX
    setGalleryAutoPlay(false)
  }

  const handleGalleryPressEnd = (clientX: number) => {
    const startX = galleryTouchStartX.current
    galleryTouchStartX.current = null
    if (images.length > 1) {
      const deltaX = startX !== null ? clientX - startX : 0
      if (Math.abs(deltaX) >= 40) {
        goToGalleryImage(deltaX < 0 ? 'next' : 'prev')
      } else {
        goToGalleryImage('next')
      }
    }
    setGalleryAutoPlay(true)
  }

  const galleryPressHandlers = {
    onTouchStart: (e: React.TouchEvent) => {
      handleGalleryPressStart(e.touches[0].clientX)
    },
    onTouchEnd: (e: React.TouchEvent) => {
      handleGalleryPressEnd(e.changedTouches[0].clientX)
    },
    onTouchCancel: () => {
      galleryTouchStartX.current = null
      setGalleryAutoPlay(true)
    },
    onMouseDown: (e: React.MouseEvent) => {
      if (e.button !== 0) return
      handleGalleryPressStart(e.clientX)
    },
    onMouseUp: (e: React.MouseEvent) => {
      if (e.button !== 0) return
      handleGalleryPressEnd(e.clientX)
    },
    onMouseLeave: (e: React.MouseEvent) => {
      if (galleryTouchStartX.current === null) return
      handleGalleryPressEnd(e.clientX)
    },
  }

  const displayServings =
    selectedPackage.id === 'starter'
      ? 7
      : selectedPackage.id === 'ultimate'
        ? 90
        : 30
  const packStory = PACK_STORIES[selectedPackage.id]

  const applyComboDiscount = () => {
    if (!comboOffer) return
    if (!comboEligible) {
      setQuantity((current) => Math.max(current, comboOffer.minQty))
      setCouponApplied(true)
      return
    }
    setCouponApplied((applied) => !applied)
  }

  const renderDiscountChip = (className: string) => {
    if (!comboOffer || quantity > comboMaxQty) return null
    return (
      <div className={className} title={comboOffer.title}>
        <Gift
          className={`h-4 w-4 shrink-0 ${discountActive ? 'text-[#187254]' : 'text-[#C48A2A]'}`}
          strokeWidth={1.75}
        />
        <span
          className={`min-w-0 flex-1 truncate text-[12px] font-semibold sm:text-[13px] ${
            discountActive ? 'text-[#187254]' : 'text-[#6A4A16]'
          }`}
        >
          {discountActive ? (
            <>
              Coupon applied
              <span className="ml-1 font-bold">{comboOffer.code}</span>
            </>
          ) : (
            <>
              {comboOffer.prompt}
              <span className="ml-1 font-bold text-[#2F7A4F]">{comboOffer.code}</span>
            </>
          )}
        </span>
        <button
          type="button"
          onClick={applyComboDiscount}
          aria-pressed={discountActive}
          className={`shrink-0 rounded-full px-3 py-1 text-[11px] font-bold tracking-wide ${
            discountActive
              ? 'bg-[#187254] text-white'
              : 'bg-[#1F5C3F] text-white hover:bg-[#174A33]'
          }`}
        >
          {discountActive ? 'Applied' : 'Apply'}
        </button>
      </div>
    )
  }

  const discountChipClass = discountActive
    ? 'border-[#187254]/25 bg-[#EAF6F0]'
    : 'border-[#F3E2B8] bg-[#FBF4E3]'

  return (
    <div className="min-h-screen overflow-x-hidden bg-[#faf8f5] pt-[4.75rem]">
      <div className="hidden md:block bg-[#187254] text-white py-2.5 px-4 text-center text-xs sm:text-sm font-semibold tracking-wider uppercase">
        <span className="inline-block w-2 h-2 rounded-full bg-emerald-300 mr-2 animate-pulse" />
        {lockedPackageId === 'transformation'
          ? 'Exclusive Offer • 30 Days Transformation Pack • Assorted Flavours'
          : `Exclusive Offer • ${supplyDaysLabel(offerPackages)} Days Supply • Assorted Flavours`}
      </div>

      <div ref={heroRef} className="bg-white md:mt-6">
        <div className="mx-auto max-w-[1600px] pb-0 lg:px-8 md:pb-6">
          <div className="flex flex-col gap-0 lg:flex-row lg:items-start">
            <div className="order-1 flex w-full flex-col gap-3 lg:sticky lg:top-[5.5rem] lg:w-1/2 lg:max-h-[calc(100vh-6.5rem)] lg:pr-6 lg:self-start">
              <div className="flex-1 relative bg-transparent rounded-none sm:rounded-lg overflow-hidden max-md:w-full">
                <div
                  className="relative aspect-square w-full overflow-hidden touch-pan-y select-none lg:max-h-[min(100%,calc(100vh-11rem))]"
                  {...galleryPressHandlers}
                >
                  {renderGallery()}
                  {images.length > 1 && (
                    <>
                      <button
                        type="button"
                        onMouseDown={(e) => e.stopPropagation()}
                        onClick={(e) => {
                          e.stopPropagation()
                          setGalleryAutoPlay(false)
                          goToGalleryImage('prev')
                          window.setTimeout(() => setGalleryAutoPlay(true), GALLERY_AUTO_MS)
                        }}
                        className="absolute left-2 sm:left-3 top-1/2 z-10 hidden -translate-y-1/2 rounded-full bg-white/90 p-2 text-black shadow-md transition-all hover:bg-white active:scale-95 md:flex"
                        aria-label="Previous image"
                      >
                        <ChevronLeft className="w-5 h-5" />
                      </button>
                      <button
                        type="button"
                        onMouseDown={(e) => e.stopPropagation()}
                        onClick={(e) => {
                          e.stopPropagation()
                          setGalleryAutoPlay(false)
                          goToGalleryImage('next')
                          window.setTimeout(() => setGalleryAutoPlay(true), GALLERY_AUTO_MS)
                        }}
                        className="absolute right-2 sm:right-3 top-1/2 z-10 hidden -translate-y-1/2 rounded-full bg-white/90 p-2 text-black shadow-md transition-all hover:bg-white active:scale-95 md:flex"
                        aria-label="Next image"
                      >
                        <ChevronRight className="w-5 h-5" />
                      </button>
                    </>
                  )}
                </div>
              </div>
              {images.length > 1 && (
                <div className="flex w-full gap-1.5 pb-1 sm:gap-2">
                  {images.map((src, index) => (
                    <button
                      key={`${src}-${index}`}
                      type="button"
                      onClick={() => {
                        setGalleryAutoPlay(false)
                        setSelectedImageIndex(index)
                        window.setTimeout(() => setGalleryAutoPlay(true), GALLERY_AUTO_MS)
                      }}
                      className={`relative aspect-square min-w-0 flex-1 overflow-hidden rounded-lg border-2 transition-colors ${
                        selectedImageIndex === index
                          ? 'border-black'
                          : 'border-transparent hover:border-gray-400'
                      }`}
                      aria-label={`View image ${index + 1}`}
                      aria-current={selectedImageIndex === index}
                    >
                      <Image
                        src={shopifyDisplayUrl(src)}
                        alt=""
                        fill
                        sizes="72px"
                        unoptimized
                        className="object-cover"
                      />
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div className="order-2 w-full lg:w-1/2 min-w-0 px-3 sm:px-6 lg:px-0 lg:pl-6 pt-3 md:pt-8 lg:pt-4 space-y-2 lg:space-y-4 lg:max-h-[calc(100vh-8rem)] lg:overflow-y-auto overflow-x-hidden max-md:overflow-x-clip lg:pr-2 scrollbar-hide">
              <div className="rounded-2xl border border-[#EEEAE3] bg-white p-2.5 shadow-[0_1px_8px_rgba(40,40,40,0.04)] sm:p-4">
                <div>
                  <div className="flex items-start justify-between gap-2 sm:gap-4">
                    <FyberWordmark className="h-7 w-auto text-[#10242C] sm:h-8" />
                    <div className="flex shrink-0 items-center gap-1.5 rounded-xl border border-[#D7E8DC] bg-[#EAF5EE] px-2 py-1.5 sm:gap-2 sm:px-3.5 sm:py-2.5">
                      <Users className="h-4 w-4 text-[#2F7A4F] sm:h-6 sm:w-6" strokeWidth={1.8} />
                      <p className="text-[9px] font-semibold leading-tight text-[#2F7A4F] sm:text-[12px]">
                        Trusted by
                        <br />
                        50,000+ Customers
                      </p>
                    </div>
                  </div>
                  <h1 className="mt-0.5">
                    <span className="block whitespace-nowrap text-[15px] font-extrabold leading-none tracking-tight text-[#171717] min-[390px]:text-[17px] sm:text-[26px]">
                      Weight Management Solution
                    </span>
                    <span className="sr-only">{selectedPackage.name}</span>
                  </h1>
                  <button
                      type="button"
                      onClick={() =>
                        document.getElementById('reviews')?.scrollIntoView({ behavior: 'smooth' })
                      }
                      className="mt-1.5 flex items-center gap-1.5 hover:opacity-80 sm:mt-2"
                      aria-label="Scroll to reviews"
                    >
                      <span className="flex items-center gap-0.5">
                        {[1, 2, 3, 4, 5].map((i) => (
                          <Star
                            key={i}
                            className="h-3.5 w-3.5 fill-amber-400 text-amber-400 sm:h-4 sm:w-4"
                            aria-hidden
                          />
                        ))}
                      </span>
                      <span className="text-xs font-bold text-[#171717] sm:text-sm">
                        {(reviewStats.totalCount > 0 ? reviewStats.averageRating : 4.3).toFixed(1)}
                      </span>
                    </button>
                </div>
                <div className="mt-2 sm:mt-4">
                  <BenefitStrip />
                </div>
              </div>

              {offerPackages.length > 1 ? (
                <PackageDurationSelector
                  packages={offerPackages}
                  selectedPackageId={selectedPackage.id}
                  onSelect={handleSelectPackage}
                />
              ) : (
                <div className="rounded-xl border-2 border-black bg-[#faf8f5] px-4 py-3">
                  <p className="text-xs font-bold uppercase tracking-wider text-gray-700">
                    Your pack
                  </p>
                  <p className="mt-1 text-base font-semibold text-gray-900">
                    {selectedPackage.name} · {selectedPackage.duration}
                  </p>
                  <p className="text-sm text-gray-600">
                    {selectedPackage.servings} · {selectedFlavour ? selectedFlavour.name : selectedPackage.flavour}
                  </p>
                  <div className="mt-2 flex items-baseline gap-2">
                    <span className="text-2xl font-black leading-none text-black">
                      ₹{formatInr(selectedPackage.price)}
                    </span>
                    {selectedPackage.comparePrice > selectedPackage.price ? (
                      <>
                        <span className="text-sm text-gray-400 line-through">
                          ₹{formatInr(selectedPackage.comparePrice)}
                        </span>
                        <span className="text-xs font-bold text-red-600">
                          {Math.round(
                            (1 - selectedPackage.price / selectedPackage.comparePrice) * 100
                          )}
                          % OFF
                        </span>
                      </>
                    ) : null}
                  </div>
                </div>
              )}
              {selectedPackage.flavours?.length ? (
                <div className="space-y-2">
                  <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#5C5C5C]">
                    Choose your flavour: <span className="text-[#171717]">{activeFlavourName}</span>
                  </p>
                  <div className="flex flex-wrap gap-2" role="radiogroup" aria-label="Flavour">
                    {selectedPackage.flavours.map((flavour) => {
                      const active = flavour.name === activeFlavourName
                      return (
                        <button
                          key={flavour.name}
                          type="button"
                          role="radio"
                          aria-checked={active}
                          onClick={() => setFlavourByPack((prev) => ({ ...prev, [selectedPackage.id]: flavour.name }))}
                          className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-2 text-[13px] font-medium transition-colors ${
                            active
                              ? 'border-[#187254] bg-[#EAF6F0] font-semibold text-[#187254] ring-1 ring-[#187254]'
                              : 'border-[#E4E4E4] bg-white text-[#171717] hover:border-[#187254]/50'
                          }`}
                        >
                          <span aria-hidden>{flavour.mark}</span>
                          {flavour.name}
                        </button>
                      )
                    })}
                  </div>
                </div>
              ) : (
                <AssortedFlavourChips variant="offer" />
              )}

              <div className="space-y-2.5">
                <div className="flex items-center gap-5">
                  <div className="flex h-11 shrink-0 items-center rounded-full border border-[#E4E4E4] bg-white px-1">
                    <button
                      type="button"
                      onClick={() => setQuantity(Math.max(1, quantity - 1))}
                      className="flex h-full items-center px-3 text-[#6B6B6B] hover:text-black"
                      aria-label="Decrease quantity"
                    >
                      <Minus className="w-4 h-4" />
                    </button>
                    <span className="min-w-[1.5rem] text-center text-sm font-bold text-[#171717]">
                      {quantity}
                    </span>
                    <button
                      type="button"
                      onClick={() => setQuantity(quantity + 1)}
                      className="flex h-full items-center px-3 text-[#6B6B6B] hover:text-black"
                      aria-label="Increase quantity"
                    >
                      <Plus className="w-4 h-4" />
                    </button>
                  </div>
                  <div className="ml-auto flex h-11 min-w-0 flex-1 items-center justify-end lg:hidden" aria-label="Accepted payment methods">
                    <PaymentIcons
                      className="!flex-nowrap w-full items-center justify-end !gap-1.5 min-[390px]:!gap-2"
                      iconClassName="h-6 w-7 shrink-0 object-contain min-[360px]:h-7 min-[360px]:w-8 min-[390px]:h-8 min-[390px]:w-9"
                    />
                  </div>
                  {renderDiscountChip(
                    `hidden h-11 min-w-0 flex-1 items-center gap-2 rounded-full border px-3 text-left transition-colors lg:flex ${discountChipClass}`
                  )}
                </div>
                {renderDiscountChip(
                  `flex h-11 w-full items-center gap-2 rounded-full border px-3 text-left transition-colors lg:hidden ${discountChipClass}`
                )}
              </div>

              <div className="space-y-3">
                <button
                  ref={buyNowRef}
                  type="button"
                  onClick={handleBuyNow}
                  disabled={isCheckingOut}
                  className="flex w-full items-center justify-center gap-2 rounded-2xl bg-[#1F5C3F] py-3.5 text-[14px] font-semibold text-white hover:bg-[#174A33] disabled:opacity-60"
                >
                  {isCheckingOut ? (
                    'Redirecting to Checkout...'
                  ) : (
                    <>
                      <ShoppingCart className="h-4 w-4" />
                      Buy Now
                      <span className="inline-flex items-baseline gap-1.5">
                        {discountAmount > 0 ? (
                          <span className="text-[13px] font-medium text-white/75 line-through decoration-2">
                            ₹{formatInr(lineTotal)}
                          </span>
                        ) : null}
                        <span>₹{formatInr(payable)}</span>
                      </span>
                      <ArrowRight className="h-4 w-4" />
                    </>
                  )}
                </button>
                <div className="grid grid-cols-3 gap-2 py-1 text-center">
                  <div className="flex flex-col items-center">
                    <Truck className="mb-1 h-5 w-5 text-[#2F7A4F]" strokeWidth={1.6} />
                    <span className="text-[11px] font-bold text-[#171717]">Free Shipping</span>
                    <span className="text-[10px] text-[#8A8A8A]">PAN India</span>
                  </div>
                  <div className="flex flex-col items-center">
                    <ShieldCheck className="mb-1 h-5 w-5 text-[#2F7A4F]" strokeWidth={1.6} />
                    <span className="text-[11px] font-bold text-[#171717]">Secure Payments</span>
                    <span className="text-[10px] text-[#8A8A8A]">UPI · Cards · Net Banking</span>
                  </div>
                  <div className="flex flex-col items-center">
                    <RotateCcw className="mb-1 h-5 w-5 text-[#2F7A4F]" strokeWidth={1.6} />
                    <span className="text-[11px] font-bold text-[#171717]">Easy Returns</span>
                    <span className="text-[10px] text-[#8A8A8A]">Hassle-Free</span>
                  </div>
                </div>
                <div className="flex items-center justify-between gap-3 rounded-2xl border border-[#F3E2B8] bg-[#FBF4E3] px-3 py-3">
                  <div className="flex min-w-0 items-center gap-2">
                    <Users className="h-8 w-8 shrink-0 text-[#C48A2A]" strokeWidth={1.5} />
                    <p className="text-[12px] leading-snug text-[#6A4A16]">
                      <span className="font-bold">Happy customers</span>
                      <span className="block text-[11px]">on their weight wellness journey with FYBER</span>
                    </p>
                  </div>
                  <p className="shrink-0 text-right text-[11px] font-semibold text-[#6A4A16]">
                    {reviewStats.averageRating.toFixed(1)}/5
                  </p>
                </div>
              </div>

              <div className="relative -mx-3 flex flex-col gap-4 bg-[#F6EFE4] px-3 pb-2 sm:-mx-6 sm:px-6 lg:mx-0 lg:bg-transparent lg:px-0">
                <div
                  aria-hidden
                  className="pointer-events-none absolute inset-x-0 top-0 h-20 bg-gradient-to-b from-white to-[#F6EFE4] lg:hidden"
                />
                <div className="relative z-10 order-2 space-y-4">
                  {packStory ? (
                    <section
                      className="relative z-10 overflow-hidden rounded-2xl border border-[#187254]/15 bg-[#f7f4ee] p-5 shadow-[0_12px_32px_rgba(24,114,84,0.06)] sm:p-6"
                      aria-labelledby="pack-description-heading"
                    >
                      <span className="absolute inset-y-0 left-0 w-1.5 bg-[#187254]" aria-hidden />
                      <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#187254]">
                        {packStory.eyebrow}
                      </p>
                      <h3
                        id="pack-description-heading"
                        className="mt-1 text-lg font-semibold tracking-tight text-gray-900"
                      >
                        {packStory.title}
                      </h3>
                      <p className="mt-1 text-xs font-medium text-gray-500">
                        {selectedPackage.duration} · {selectedPackage.servings} · Assorted flavours
                      </p>
                      <div className="mt-3 space-y-2.5 text-sm leading-relaxed text-gray-700">
                        {packStory.body.map((paragraph) => (
                          <p key={paragraph}>{paragraph}</p>
                        ))}
                      </div>
                      <ul className="mt-4 flex flex-wrap gap-2">
                        {packStory.highlights.map((item) => (
                          <li
                            key={item}
                            className="rounded-full border border-[#187254]/20 bg-white px-3 py-1 text-[11px] font-semibold text-[#187254]"
                          >
                            {item}
                          </li>
                        ))}
                      </ul>
                    </section>
                  ) : null}
                </div>

                <div className="relative z-10 order-1 -mx-3 sm:-mx-6 lg:mx-0">
                  <MoneyBackGuarantee variant="solid" />
                </div>
                <div className="relative z-10 order-3 -mx-3 sm:-mx-6 lg:mx-0">
                  <ResultsTimeline compact />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {showStickyCtas ? (
        <div
          data-site-sticky-cta
          className="fixed bottom-0 left-0 right-0 z-50 border-t border-gray-200 bg-white px-4 py-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] shadow-[0_-4px_10px_rgba(0,0,0,0.05)] md:hidden"
        >
          <div className="max-w-7xl mx-auto">
            <button
              type="button"
              onClick={handleBuyNow}
              disabled={isCheckingOut}
              className="flex h-12 w-full items-center justify-center gap-2 rounded-2xl bg-[#1F5C3F] px-4 text-sm font-semibold text-white hover:bg-[#174A33] disabled:opacity-60"
            >
              {isCheckingOut ? (
                'Redirecting...'
              ) : (
                <>
                  Buy Now
                  <span className="inline-flex items-baseline gap-1.5">
                    {discountAmount > 0 ? (
                      <span className="text-[13px] font-medium text-white/75 line-through decoration-2">
                        ₹{formatInr(lineTotal)}
                      </span>
                    ) : null}
                    <span>₹{formatInr(payable)}</span>
                  </span>
                </>
              )}
            </button>
          </div>
        </div>
      ) : null}

      <ReelsSection
        className="bg-[#F6EFE4] pb-4 pt-5 md:pb-5 md:pt-6 lg:pb-6 lg:pt-8"
        edgeFromClassName="from-[#F6EFE4]"
      />
      <OfferBenefitsSection />
      <ProductPageLowerSections
        productSlug={selectedPackage.handle}
        productTitle={selectedPackage.name}
      />
    </div>
  )
}
