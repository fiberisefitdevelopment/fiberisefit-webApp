'use client'

import { useEffect, useRef, useState } from 'react'

export default function FullWidthVideoSection() {
  const videoRef = useRef<HTMLVideoElement>(null)
  const containerRef = useRef<HTMLDivElement>(null)
  const [isVisible, setIsVisible] = useState(false)

  useEffect(() => {
    const el = containerRef.current
    if (!el) return

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsVisible(true)
          observer.disconnect()
        }
      },
      { rootMargin: '300px' }
    )
    observer.observe(el)
    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    if (isVisible && videoRef.current) {
      videoRef.current.play().catch(() => {})
    }
  }, [isVisible])

  return (
    <section ref={containerRef} className="hidden w-full m-0 p-0 overflow-hidden md:block">
      <div className="relative h-screen w-full max-md:h-0 md:aspect-[21/9]">
        {isVisible ? (
          <video
            ref={videoRef}
            loop
            muted
            playsInline
            preload="none"
            poster="/banners/natural-origins-forest.jpg"
            className="h-full w-full object-cover"
          >
            <source
              src="https://cdn.shopify.com/videos/c/o/v/a2aa0673976e4f9eaaaec99a01bfd6bb.webm"
              type="video/webm"
            />
          </video>
        ) : (
          <img
            src="/banners/natural-origins-forest.jpg"
            alt=""
            className="h-full w-full object-cover"
            decoding="async"
            draggable={false}
          />
        )}

        <div className="absolute inset-0 bg-black/40" />
        <div
          aria-hidden
          className="pointer-events-none absolute inset-x-0 top-0 z-[2] h-12 bg-gradient-to-b from-white to-transparent md:h-16 lg:h-20"
        />
        <div
          aria-hidden
          className="pointer-events-none absolute inset-x-0 bottom-0 z-[2] h-12 bg-gradient-to-t from-white to-transparent md:h-16 lg:h-20"
        />

        <div
          className="absolute inset-0 z-[1] flex flex-col items-center justify-center px-4 text-center"
          style={{ fontFamily: 'QuadratGrotesk, sans-serif' }}
        >
          <h2 className="mb-8 text-3xl font-normal tracking-tight text-white md:mb-10 md:text-4xl lg:mb-12 lg:text-5xl">
            Natural Origins , Scientific Discipline
          </h2>
          <p className="mb-8 text-sm uppercase leading-[1.8] tracking-[0.2em] text-white/90 md:mb-10 md:text-base md:leading-[2] lg:text-lg">
            Exceptionally sourced natural ingredients, <br /> elevated through science to meet the
            highest standards.
          </p>
        </div>
      </div>
    </section>
  )
}
