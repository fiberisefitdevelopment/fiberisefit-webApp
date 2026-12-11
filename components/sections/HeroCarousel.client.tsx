'use client'

import { useState, useEffect, useRef } from 'react'
import Link from 'next/link'
import { useCartStore } from '@/store/cartStore'
import { HERO_SLIDES } from '@/lib/homepage-hero'
import { HERO_FALLBACK_PRODUCTS } from '@/lib/homepage-products'
import type { StorefrontProduct } from '@/lib/shopify/fetch-products'
import HeroSlideImage from '@/components/sections/HeroSlideImage'

type HeroCarouselClientProps = {
  products: StorefrontProduct[]
}

export default function HeroCarouselClient({ products }: HeroCarouselClientProps) {
  const [currentIndex, setCurrentIndex] = useState(0)
  const [hasTransitioned, setHasTransitioned] = useState(false)
  const [isAdding, setIsAdding] = useState<string | null>(null)
  const [isDesktop, setIsDesktop] = useState(false)
  const addItem = useCartStore((state) => state.addItem)
  const slides = isDesktop
    ? HERO_SLIDES.filter((item) => !('hideOnDesktop' in item && item.hideOnDesktop))
    : HERO_SLIDES
  const slide = slides[currentIndex] ?? slides[0]
  const touchStartX = useRef(0)
  const didSwipe = useRef(false)

  useEffect(() => {
    const mq = window.matchMedia('(min-width: 768px)')
    const apply = () => setIsDesktop(mq.matches)
    apply()
    mq.addEventListener('change', apply)
    return () => mq.removeEventListener('change', apply)
  }, [])

  useEffect(() => {
    if (currentIndex >= slides.length) {
      setCurrentIndex(0)
    }
  }, [currentIndex, slides.length])

  useEffect(() => {
    if (!slides.length) return
    const timer = window.setInterval(() => {
      setHasTransitioned(true)
      setCurrentIndex((prevIndex) => (prevIndex + 1) % slides.length)
    }, 6000)
    return () => window.clearInterval(timer)
  }, [currentIndex, slides.length])

  const handleOrderNow = async (productSearch: string) => {
    try {
      setIsAdding(productSearch)
      const foundProduct = products.find((p) => p.title.toLowerCase().includes(productSearch))
      const productDetails = foundProduct || HERO_FALLBACK_PRODUCTS[productSearch]

      if (productDetails) {
        addItem({
          id: productDetails.id,
          title: productDetails.title,
          price: productDetails.price,
          compareAtPrice:
            'comparePrice' in productDetails &&
            productDetails.comparePrice != null &&
            productDetails.comparePrice > productDetails.price
              ? productDetails.comparePrice
              : undefined,
          image: productDetails.image,
          handle: productDetails.slug,
        })
      }
    } finally {
      setIsAdding(null)
    }
  }

  const handleSelectSlide = (index: number) => {
    if (index !== currentIndex) {
      setHasTransitioned(true)
      setCurrentIndex(index)
    }
  }

  const goTo = (index: number) => {
    const next = (index + slides.length) % slides.length
    if (next === currentIndex) return
    setHasTransitioned(true)
    setCurrentIndex(next)
  }

  return (
    <section className="relative w-full overflow-hidden bg-[#f3eee6] pt-[5.5rem] md:pt-0 group">
      <div
        className="relative w-full aspect-[810/1024] md:h-auto md:aspect-[1024/458]"
        onTouchStart={(e) => {
          touchStartX.current = e.touches[0].clientX
          didSwipe.current = false
        }}
        onTouchEnd={(e) => {
          const dx = e.changedTouches[0].clientX - touchStartX.current
          if (Math.abs(dx) < 48) return
          didSwipe.current = true
          goTo(currentIndex + (dx < 0 ? 1 : -1))
        }}
      >
        <div className="absolute inset-x-4 bottom-4 z-30 flex gap-1.5 md:hidden">
          {slides.map((item, index) => (
            <button
              key={item.key}
              type="button"
              aria-label={`Go to slide ${index + 1}`}
              className="h-4 flex-1 py-1.5"
              onClick={(e) => {
                e.preventDefault()
                e.stopPropagation()
                handleSelectSlide(index)
              }}
            >
              <span className="block h-[2.5px] overflow-hidden rounded-full bg-black/25 shadow-[0_1px_1px_rgba(255,255,255,0.45)]">
                <span
                  key={`${item.key}-${currentIndex}-${index === currentIndex ? 'play' : 'idle'}`}
                  className={`block h-full rounded-full bg-white ${
                    index < currentIndex
                      ? 'w-full'
                      : index === currentIndex
                        ? 'hero-story-progress w-full'
                        : 'w-0'
                  }`}
                />
              </span>
            </button>
          ))}
        </div>

        <div key={slide.key} className={`absolute inset-0 ${hasTransitioned ? 'hero-slide-in' : ''}`}>
          <Link
            href={`/products/${slide.slug}`}
            className="absolute inset-0 cursor-pointer"
            title={`View ${slide.alt}`}
            onClick={(e) => {
              if (didSwipe.current) {
                e.preventDefault()
                didSwipe.current = false
              }
            }}
          >
            <HeroSlideImage slide={slide} isPriority={currentIndex === 0} />
          </Link>
          {slide.hideCta ? null : (
            <button
              type="button"
              onClick={() => handleOrderNow(slide.productSearch)}
              disabled={isAdding !== null}
              className={`absolute bottom-[10%] md:bottom-[15%] left-1/2 md:left-[16%] -translate-x-1/2 md:translate-x-0 z-20 px-8 py-3.5 md:px-12 md:py-4 rounded-full text-xs md:text-sm font-bold uppercase tracking-[0.2em] transition-all duration-300 shadow-[0_4px_25px_rgba(0,0,0,0.2)] active:scale-95 focus:outline-none focus:ring-2 focus:ring-offset-2 ${slide.btnClass}`}
            >
              {isAdding === slide.productSearch ? 'Adding...' : slide.btnText}
            </button>
          )}
        </div>

        <div className="absolute bottom-4 md:bottom-6 left-1/2 z-30 hidden -translate-x-1/2 items-center gap-1 rounded-full bg-black/15 px-2.5 py-1 backdrop-blur-sm md:flex">
          {slides.map((item, index) => (
            <button
              key={item.key}
              type="button"
              onClick={(e) => {
                e.preventDefault()
                e.stopPropagation()
                handleSelectSlide(index)
              }}
              className="flex min-h-[32px] min-w-[32px] items-center justify-center rounded-full p-2 focus:outline-none focus-visible:ring-2 focus-visible:ring-white"
              aria-label={`Go to slide ${index + 1}`}
            >
              <span
                className={`block h-2 rounded-full transition-all duration-300 ${
                  index === currentIndex ? 'w-6 bg-white' : 'w-2 bg-white/50 hover:bg-white/80'
                }`}
              />
            </button>
          ))}
        </div>
      </div>
    </section>
  )
}
