'use client'

import React from 'react'
import { Check } from 'lucide-react'
import { formatInr } from '@/lib/utils'

export interface PackageOption {
  id: 'starter' | 'transformation' | 'ultimate' | 'elite'
  name: string
  duration: string
  badge?: string
  badgeBg?: string
  badgeTextColor?: string
  servings: string
  flavour: string
  price: number
  comparePrice: number
  handle: string
  variantId: string
  shopifyId: string
  image: string
  images: string[]
  description: string
  includes?: string
  /** Shopify flavour variants the customer can pick (first one is the default). */
  flavours?: { name: string; variantId: string; mark: string }[]
}

interface PackageDurationSelectorProps {
  packages: PackageOption[]
  selectedPackageId: string
  onSelect: (pkg: PackageOption) => void
}

export default function PackageDurationSelector({
  packages,
  selectedPackageId,
  onSelect,
}: PackageDurationSelectorProps) {
  return (
    <div className="w-full space-y-1.5 sm:space-y-3" role="radiogroup" aria-label="Select Package Duration">
      <label className="block text-[11px] font-bold uppercase tracking-[0.14em] text-[#5C5C5C]">
        Select Pack
      </label>

      <div
        className={`grid gap-1.5 pt-2.5 sm:gap-3 ${packages.length === 1 ? 'max-w-[240px]' : ''}`}
        style={{
          gridTemplateColumns: `repeat(${Math.max(packages.length, 1)}, minmax(0, 1fr))`,
        }}
      >
        {packages.map((pkg) => {
          const isSelected = pkg.id === selectedPackageId
          const discountPercent =
            pkg.comparePrice > pkg.price
              ? Math.round((1 - pkg.price / pkg.comparePrice) * 100)
              : null
          const popular = pkg.id === 'transformation'

          return (
            <button
              key={pkg.id}
              type="button"
              role="radio"
              aria-checked={isSelected}
              tabIndex={0}
              onClick={() => onSelect(pkg)}
              onKeyDown={(e) => {
                if (e.key === ' ' || e.key === 'Enter') {
                  e.preventDefault()
                  onSelect(pkg)
                }
              }}
              className={`relative flex min-w-0 flex-col rounded-2xl border px-1.5 pb-2.5 pt-3 text-left transition-colors sm:px-3 sm:pb-4 sm:pt-3.5 ${
                isSelected
                  ? 'border-[#2F7A4F] bg-[#EAF5EE]'
                  : 'border-[#E6E6E6] bg-white hover:border-[#C8C8C8]'
              }`}
            >
              {popular ? (
                <span className="absolute -top-2.5 left-1/2 z-10 -translate-x-1/2 whitespace-nowrap rounded-full bg-[#2F7A4F] px-1.5 py-0.5 text-[8px] font-semibold text-white sm:px-2 sm:text-[10px]">
                  Most Popular
                </span>
              ) : null}
              <div className="flex items-start gap-1 sm:gap-1.5">
                <span
                  className={`mt-0.5 flex h-3.5 w-3.5 shrink-0 items-center justify-center rounded-full sm:h-4 sm:w-4 ${
                    isSelected ? 'bg-[#2F7A4F] text-white' : 'border border-[#C9C9C9] bg-white'
                  }`}
                >
                  {isSelected ? <Check className="h-2 w-2 sm:h-2.5 sm:w-2.5" strokeWidth={3} /> : null}
                </span>
                <span className="min-w-0">
                  <span className="block text-[12px] font-bold leading-tight text-[#171717] sm:text-[15px]">
                    {pkg.duration}
                  </span>
                  <span className="mt-0.5 block text-[9px] leading-tight text-[#6B6B6B] sm:text-[11px]">
                    {pkg.name.replace(' Pack', '')} Pack
                  </span>
                </span>
              </div>

              <div className="mt-2 pl-[18px] sm:mt-3 sm:pl-[22px]">
                <p className="text-[13px] font-extrabold leading-none text-[#171717] sm:text-lg">
                  ₹{formatInr(pkg.price)}
                </p>
                {pkg.comparePrice > pkg.price ? (
                  <p className="mt-1 flex flex-wrap items-center gap-0.5 sm:gap-1">
                    <span className="text-[10px] text-[#B0B0B0] line-through sm:text-[11px]">
                      ₹{formatInr(pkg.comparePrice)}
                    </span>
                    {discountPercent ? (
                      <span className="rounded-full bg-[#F6E3B8] px-1 py-0.5 text-[8px] font-bold text-[#8A5A10] sm:px-1.5 sm:text-[10px]">
                        {discountPercent}% OFF
                      </span>
                    ) : null}
                  </p>
                ) : null}
              </div>
            </button>
          )
        })}
      </div>
    </div>
  )
}
