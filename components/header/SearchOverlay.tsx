'use client'

import { useEffect, useMemo, useRef } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { ArrowUpRight, Search, X } from 'lucide-react'

const SEARCH_ITEMS = [
  {
    name: 'FYBER Transformation Pack',
    href: '/products/transformation-pack',
    image: '/catalog/transformation-pack-mobile.webp',
    blurb: '30 sachets · daily cravings control',
  },
  {
    name: 'FYBER Ultimate Pack',
    href: '/products/ultimate-pack',
    image: '/catalog/ultimate-pack-mobile.webp',
    blurb: '90 sachets · free Lyte Band',
  },
  {
    name: 'FYBER Elite Pack',
    href: '/products/elite-pack',
    image: '/catalog/elite-pack-mobile.webp',
    blurb: '120 sachets · long-term results',
  },
  {
    name: 'LYTE',
    href: '/lyte',
    image: '/icons/I Mark - BC 01.png',
    blurb: 'Band · sleep, steps, recovery',
  },
] as const

type SearchOverlayProps = {
  open: boolean
  query: string
  onQueryChange: (value: string) => void
  onClose: () => void
  panelRef: React.Ref<HTMLDivElement>
}

export default function SearchOverlay({
  open,
  query,
  onQueryChange,
  onClose,
  panelRef,
}: SearchOverlayProps) {
  const inputRef = useRef<HTMLInputElement>(null)
  const trimmed = query.trim().toLowerCase()
  const results = useMemo(
    () =>
      SEARCH_ITEMS.filter(
        (item) =>
          item.name.toLowerCase().includes(trimmed) || item.blurb.toLowerCase().includes(trimmed)
      ),
    [trimmed]
  )

  useEffect(() => {
    if (!open) return
    const id = window.setTimeout(() => inputRef.current?.focus(), 180)
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      window.clearTimeout(id)
      document.body.style.overflow = prev
    }
  }, [open])

  if (!open) return null

  return (
    <div className="fixed inset-0 z-[55] lg:top-[5.5rem]" role="dialog" aria-modal="true" aria-label="Search">
      <button
        type="button"
        className="animate-search-backdrop absolute inset-0 bg-[#122232]/35 backdrop-blur-[2px] max-lg:bottom-[var(--mobile-bottom-nav-h)]"
        aria-label="Close search"
        onClick={onClose}
      />

      <div
        ref={panelRef}
        className="animate-search-sheet absolute inset-x-0 bottom-[var(--mobile-bottom-nav-h)] max-h-[min(72dvh,34rem)] overflow-hidden rounded-t-[1.75rem] bg-[#F7F4EE] shadow-[0_-18px_50px_rgba(18,34,50,0.16)] lg:inset-x-auto lg:bottom-auto lg:left-1/2 lg:top-4 lg:w-[min(34rem,calc(100vw-2rem))] lg:max-h-[min(70vh,32rem)] lg:rounded-[1.5rem]"
      >
        <div className="flex justify-center pt-3 lg:hidden">
          <span className="h-1 w-10 rounded-full bg-[#1a1a1a]/15" />
        </div>

        <div className="flex items-start justify-between gap-3 px-5 pb-3 pt-2 lg:pt-5">
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-[#8a7a62]">Find your pack</p>
            <h2 className="mt-0.5 font-serif text-xl text-[#122232]">What are you looking for?</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white text-[#122232] shadow-sm"
            aria-label="Close search"
          >
            <X className="h-4 w-4" strokeWidth={1.8} />
          </button>
        </div>

        <div className="px-5">
          <label htmlFor="site-search" className="sr-only">
            Search
          </label>
          <div className="relative">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#1F4031]" />
            <input
              ref={inputRef}
              id="site-search"
              type="search"
              value={query}
              onChange={(e) => onQueryChange(e.target.value)}
              placeholder="Search packs, LYTE, ritual…"
              className="w-full rounded-full border border-[#1F4031]/12 bg-white py-3 pl-11 pr-4 text-sm text-[#122232] outline-none placeholder:text-[#122232]/35 focus:border-[#1F4031]/35"
            />
          </div>
        </div>

        <p className="px-5 pt-4 text-[10px] font-semibold uppercase tracking-[0.2em] text-[#8a7a62]">
          {trimmed ? 'Results' : 'Popular'}
        </p>

        <ul className="mt-1 max-h-[46dvh] space-y-1.5 overflow-y-auto px-4 pb-[calc(1.25rem+env(safe-area-inset-bottom,0px))] lg:max-h-[22rem] lg:pb-5">
          {results.length === 0 ? (
            <li className="rounded-2xl bg-white/70 px-4 py-6 text-center text-sm text-[#122232]/50">
              No matches for “{query.trim()}”
            </li>
          ) : (
            results.map((item, index) => (
              <li
                key={item.href}
                className="animate-search-item"
                style={{ animationDelay: `${80 + index * 55}ms` }}
              >
                <Link
                  href={item.href}
                  className="flex items-center gap-3 rounded-2xl bg-white px-2.5 py-2.5 shadow-[0_1px_0_rgba(18,34,50,0.04)] transition-colors hover:bg-[#EFEBE3]"
                  onClick={onClose}
                >
                  <span className="relative h-14 w-14 shrink-0 overflow-hidden rounded-xl bg-[#F3EEE6]">
                    <Image src={item.image} alt="" fill className="object-contain p-1" sizes="56px" />
                  </span>
                  <span className="min-w-0 flex-1 text-left">
                    <span className="block truncate text-sm font-medium text-[#122232]">{item.name}</span>
                    <span className="mt-0.5 block truncate text-xs text-[#6B6560]">{item.blurb}</span>
                  </span>
                  <ArrowUpRight className="h-4 w-4 shrink-0 text-[#1F4031]" strokeWidth={1.7} />
                </Link>
              </li>
            ))
          )}
        </ul>
      </div>
    </div>
  )
}
