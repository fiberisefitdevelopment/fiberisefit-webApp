'use client'

import { useEffect, useState } from 'react'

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

function cardOffset(index: number, current: number, total: number) {
  let offset = index - current
  if (offset > total / 2) offset -= total
  if (offset < -total / 2) offset += total
  return offset
}

export default function EnergyResetSection() {
  const [current, setCurrent] = useState(0)
  const total = doctorReviews.length

  useEffect(() => {
    const timer = window.setInterval(() => {
      setCurrent((value) => (value + 1) % total)
    }, 5500)
    return () => window.clearInterval(timer)
  }, [total])

  return (
    <section className="relative w-full overflow-hidden bg-white py-12 md:py-16">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 top-0 h-24 bg-gradient-to-b from-[#F6F3EC] to-transparent md:h-32"
      />
      <header className="mx-auto mb-8 max-w-2xl px-4 text-center md:mb-10">
        <h2 className="font-sans text-[1.65rem] font-bold tracking-tight text-[#111] md:text-3xl lg:text-[2.35rem]">
          Trusted by Doctors
        </h2>
        <p className="mt-2 text-[14px] leading-relaxed text-[#5c5c5c] md:text-base">
          Discover why so many doctors trust FYBER with daily wellbeing.
        </p>
      </header>

      <div className="relative mx-auto h-[360px] max-w-5xl sm:h-[340px] md:h-[380px]">
        {doctorReviews.map((review, index) => {
          const offset = cardOffset(index, current, total)
          const isCenter = offset === 0
          const visible = Math.abs(offset) <= 1

          return (
            <article
              key={review.name}
              aria-hidden={!isCenter}
              onClick={() => {
                if (!isCenter) setCurrent(index)
              }}
              className={`absolute left-1/2 top-4 flex h-[calc(100%-1.5rem)] w-[min(82vw,300px)] -translate-x-1/2 cursor-pointer flex-col items-center rounded-[1.75rem] border bg-white px-5 py-6 text-center transition-[transform,filter,opacity,box-shadow] duration-500 ease-out md:top-5 md:w-[380px] md:px-8 md:py-8 ${
                isCenter
                  ? 'z-20 border-black/[0.06] shadow-[0_22px_50px_rgba(17,17,17,0.14)]'
                  : 'z-10 border-transparent shadow-[0_8px_24px_rgba(17,17,17,0.06)] max-md:[filter:blur(6px)_saturate(0.75)]'
              } ${visible ? '' : 'pointer-events-none'}`}
              style={{
                transform: `translateX(calc(-50% + ${offset * 62}%)) scale(${isCenter ? 1 : 0.86})`,
                opacity: visible ? (isCenter ? 1 : 0.55) : 0,
              }}
            >
              <svg
                viewBox="0 0 48 36"
                className="mb-3 h-6 w-8 text-[#111] md:h-7 md:w-9"
                fill="currentColor"
                aria-hidden
              >
                <path d="M0 36V16.2C0 7.2 5.4 1.2 14.4 0L16.8 6C11.4 7.5 8.4 11.1 8.4 16.8H16.8V36H0Zm28.8 0V16.2C28.8 7.2 34.2 1.2 43.2 0L45.6 6C40.2 7.5 37.2 11.1 37.2 16.8H45.6V36H28.8Z" />
              </svg>
              <blockquote className="flex-1">
                <p className="text-[12.5px] leading-[1.55] text-[#2a2a2a] md:text-[13.5px] md:leading-[1.6]">
                  {review.quote}
                </p>
              </blockquote>
              <div className="mt-4 flex flex-col items-center">
                <span className="mb-2 flex h-10 w-10 items-center justify-center overflow-hidden rounded-full bg-[#E7EEE9] text-[11px] font-semibold tracking-wide text-[#366F55]">
                  {review.initials}
                </span>
                <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-[#111]">
                  {review.name}
                </p>
                <p className="mt-0.5 text-[11px] text-[#7a7a7a]">{review.role}</p>
              </div>
            </article>
          )
        })}
      </div>

      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 bottom-0 hidden h-16 bg-gradient-to-b from-transparent to-white md:block"
      />
      <div className="relative z-10 mt-5 flex items-center justify-center gap-2">
        {doctorReviews.map((review, index) => (
          <button
            key={review.name}
            type="button"
            aria-label={`Show review from ${review.name}`}
            onClick={() => setCurrent(index)}
            className={`rounded-full transition-all ${
              index === current ? 'h-2 w-2 bg-[#111]' : 'h-1.5 w-1.5 bg-[#cfcfcf] hover:bg-[#999]'
            }`}
          />
        ))}
      </div>
    </section>
  )
}
