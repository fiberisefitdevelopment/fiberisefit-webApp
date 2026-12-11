'use client'

import { useEffect, useRef, useState } from 'react'

const doctorReviews = [
  {
    quote:
      'Sustainable weight management begins with appetite control. A formulation like FYBER that promotes natural satiety through soluble fiber can help individuals manage portion sizes and cravings more effectively while maintaining a strong safety profile.',
    name: 'Dr Swati Singh',
    role: 'New Delhi',
    initials: 'SS',
  },
  {
    quote:
      'The combination of prebiotic fiber with probiotic support is a thoughtful approach. By supporting gut microbiome balance and SCFA signalling, formulations like FYBER may assist in appetite regulation and metabolic stability safely.',
    name: 'Dr Manish Pant',
    role: 'UNDP',
    initials: 'MP',
  },
  {
    quote:
      'Maintaining energy and focus during calorie restriction can be challenging. The inclusion of L-Carnitine L-Tartrate and L-Tyrosine may help support metabolic efficiency and mental clarity, which often improves dietary adherence.',
    name: 'Dr Mohammad Kaukab',
    role: 'Centre for Sight',
    initials: 'MK',
  },
  {
    quote:
      'Approaches that support satiety, gut health, and metabolic balance using nutritionally derived ingredients can be valuable adjuncts to lifestyle-based weight management. Supporting satiety through soluble fiber and gut signaling is a safer and more sustainable approach.',
    name: 'Dr Deepak Agrawal',
    role: 'AIIMS New Delhi',
    initials: 'DA',
  },
]

function QuoteMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 48 36" className={className} fill="currentColor" aria-hidden>
      <path d="M0 36V16.2C0 7.2 5.4 1.2 14.4 0L16.8 6C11.4 7.5 8.4 11.1 8.4 16.8H16.8V36H0Zm28.8 0V16.2C28.8 7.2 34.2 1.2 43.2 0L45.6 6C40.2 7.5 37.2 11.1 37.2 16.8H45.6V36H28.8Z" />
    </svg>
  )
}

function DoctorCard({ review }: { review: (typeof doctorReviews)[number] }) {
  return (
    <article className="relative flex h-full flex-col rounded-2xl border border-[#122232]/[0.08] bg-white p-5 shadow-[0_12px_32px_rgba(18,34,50,0.05)] md:p-6">
      <QuoteMark className="h-5 w-7 shrink-0 text-[#C4A574] md:h-6 md:w-8" />
      <blockquote className="mt-3">
        <p className="text-[13.5px] leading-[1.65] text-[#2a3140] md:text-[14.5px] md:leading-[1.7]">
          {review.quote}
        </p>
      </blockquote>
      <div className="mt-4 flex items-center gap-3 border-t border-[#122232]/[0.07] pt-4">
        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#122232] text-[11px] font-semibold tracking-[0.14em] text-[#E8D5A8]">
          {review.initials}
        </span>
        <div>
          <p className="text-[12px] font-bold uppercase tracking-[0.14em] text-[#122232]">{review.name}</p>
          <p className="mt-0.5 text-[12px] text-[#6b7280]">{review.role}</p>
        </div>
      </div>
    </article>
  )
}

const LOOP_CARDS = [...doctorReviews, ...doctorReviews]

export default function EnergyResetSection() {
  const scrollerRef = useRef<HTMLDivElement>(null)
  const indexRef = useRef(0)
  const jumpingRef = useRef(false)
  const [paused, setPaused] = useState(false)
  const total = doctorReviews.length

  const settleLoop = () => {
    const scroller = scrollerRef.current
    if (!scroller || jumpingRef.current) return
    if (indexRef.current < total) return
    jumpingRef.current = true
    const real = indexRef.current % total
    const card = scroller.children[real] as HTMLElement | undefined
    if (card) scroller.scrollTo({ left: card.offsetLeft, behavior: 'auto' })
    indexRef.current = real
    jumpingRef.current = false
  }

  useEffect(() => {
    const scroller = scrollerRef.current
    if (!scroller) return
    const onScrollEnd = () => settleLoop()
    scroller.addEventListener('scrollend', onScrollEnd)
    return () => scroller.removeEventListener('scrollend', onScrollEnd)
  }, [])

  useEffect(() => {
    if (paused) return
    const timer = window.setInterval(() => {
      const scroller = scrollerRef.current
      if (!scroller) return
      const next = indexRef.current + 1
      const card = scroller.children[next] as HTMLElement | undefined
      if (!card) return
      indexRef.current = next
      scroller.scrollTo({ left: card.offsetLeft, behavior: 'smooth' })
      window.setTimeout(settleLoop, 700)
    }, 6500)
    return () => window.clearInterval(timer)
  }, [paused])

  return (
    <section className="relative w-full overflow-hidden bg-[#F6F3EC] py-8 md:py-10 lg:py-12">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#C4A574]/55 to-transparent"
      />

      <div className="mx-auto max-w-6xl px-4 md:px-8">
        <header className="mb-5 text-center md:mb-6">
          <p className="text-[11px] font-semibold uppercase tracking-[0.28em] text-[#C4A574]">
            Clinical perspective
          </p>
          <h2 className="mt-2 font-sans text-[1.7rem] font-bold tracking-tight text-[#122232] md:text-4xl">
            Trusted by Doctors
          </h2>
          <p className="mx-auto mt-2 max-w-xl text-[14px] leading-relaxed text-[#5c6570] md:text-base">
            Discover why clinicians recommend FYBER as part of daily wellbeing.
          </p>
        </header>

        <div
          className="relative"
          onMouseEnter={() => setPaused(true)}
          onMouseLeave={() => setPaused(false)}
        >
          <div
            ref={scrollerRef}
            className="flex items-stretch snap-x snap-mandatory gap-4 overflow-x-auto scrollbar-hide md:gap-5 lg:gap-6"
            onScroll={(event) => {
              if (jumpingRef.current) return
              const scroller = event.currentTarget
              const cards = [...scroller.children] as HTMLElement[]
              const index = cards.reduce((closest, card, i) => {
                const prev = cards[closest]
                return Math.abs(card.offsetLeft - scroller.scrollLeft) <
                  Math.abs(prev.offsetLeft - scroller.scrollLeft)
                  ? i
                  : closest
              }, 0)
              indexRef.current = index
            }}
          >
            {LOOP_CARDS.map((review, index) => (
              <div
                key={`${review.name}-${index}`}
                className="w-[min(85vw,22.5rem)] shrink-0 snap-start md:w-[calc(50%-0.625rem)] lg:w-[calc(50%-0.75rem)]"
              >
                <DoctorCard review={review} />
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
