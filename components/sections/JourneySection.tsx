'use client'

import { useEffect, useRef, useState } from 'react'

const MILESTONES = [
  { day: '7 Days', copy: 'Feel more in control with fewer cravings.' },
  { day: '30 Days', copy: 'Settle into a more balanced routine.' },
  { day: '90 Days', copy: 'Build visible, steady progress.' },
  { day: '120 Days', copy: 'Feel lighter, more active and in sync.' },
] as const

export default function JourneySection() {
  const sectionRef = useRef<HTMLElement>(null)
  const [fill, setFill] = useState(0)

  useEffect(() => {
    const el = sectionRef.current
    if (!el) return
    const update = () => {
      const rect = el.getBoundingClientRect()
      const visible = Math.min(
        1,
        Math.max(0, (window.innerHeight - rect.top) / (rect.height + window.innerHeight * 0.35)),
      )
      setFill(visible)
    }
    update()
    window.addEventListener('scroll', update, { passive: true })
    window.addEventListener('resize', update)
    return () => {
      window.removeEventListener('scroll', update)
      window.removeEventListener('resize', update)
    }
  }, [])

  return (
    <section
      ref={sectionRef}
      className="relative -mt-px overflow-hidden bg-[#F6F3EC] pb-4 pt-12 md:pb-20 md:pt-16 lg:min-h-[680px] lg:pb-24 lg:pt-20 md:[mask-image:linear-gradient(black_0%,black_calc(100%-8rem),transparent_100%)]"
    >
      <div
        aria-hidden
        className="pointer-events-none absolute inset-y-0 left-[30%] right-0 hidden lg:block"
      >
        <div className="absolute left-[8%] top-[6%] h-[70%] w-[78%] rounded-[999px] bg-[radial-gradient(ellipse_at_center,rgba(232,213,168,0.38)_0%,rgba(246,243,236,0.05)_64%,transparent_78%)]" />
        <img
          src="/journey/fyber-journey-trio.webp"
          alt=""
          className="absolute left-[2%] top-[4%] h-[84%] w-[90%] object-contain object-center"
          style={{
            maskImage: 'radial-gradient(ellipse 74% 68% at 52% 44%, #000 38%, transparent 78%)',
            WebkitMaskImage: 'radial-gradient(ellipse 74% 68% at 52% 44%, #000 38%, transparent 78%)',
          }}
        />
      </div>

      <div className="relative z-10 mx-auto flex max-w-7xl flex-col px-4 sm:px-6 lg:min-h-[560px] lg:justify-between lg:px-8">
        <div className="mx-auto max-w-md text-center lg:mx-0 lg:max-w-[30rem] lg:pt-2 lg:text-left">
          <p className="text-[11px] font-semibold uppercase tracking-[0.32em] text-[#8a7a62] md:text-xs">
            The FYBER journey
          </p>
          <h2 className="mt-4 text-[1.85rem] font-semibold leading-[1.12] tracking-tight text-[#122232] sm:text-[2.15rem] md:text-[3.05rem]">
            A more balanced you,{' '}
            <span className="font-serif italic font-medium text-[#b8860b]">over time.</span>
          </h2>
          <p className="mx-auto mt-4 max-w-sm text-[14px] leading-relaxed text-[#122232]/58 sm:text-[15px] lg:mx-0 lg:mt-5 lg:max-w-md md:text-base">
            A simple habit that fits into your life, with noticeable changes as you stay consistent.
          </p>
        </div>

        <div className="relative mx-auto mt-7 w-full max-w-lg lg:hidden">
          <div className="pointer-events-none absolute left-1/2 top-[10%] h-[70%] w-[92%] -translate-x-1/2 rounded-full bg-[radial-gradient(ellipse_at_center,rgba(232,213,168,0.4)_0%,transparent_72%)]" />
          <img
            src="/journey/fyber-journey-trio.webp"
            alt="A more balanced you over 7, 30, 90 and 120 days"
            className="relative z-[1] h-auto w-full object-contain"
            style={{
              maskImage: 'radial-gradient(ellipse 86% 78% at 50% 46%, #000 48%, transparent 82%)',
              WebkitMaskImage: 'radial-gradient(ellipse 86% 78% at 50% 46%, #000 48%, transparent 82%)',
            }}
          />
        </div>

        <div className="relative z-20 mt-8 md:mt-12 lg:mt-6">
          <div className="absolute left-[6%] right-[6%] top-[1.2rem] hidden h-px bg-[#e8d5a8]/55 md:block" />
          <div
            className="absolute left-[6%] top-[1.2rem] hidden h-px bg-[#c9a227] md:block"
            style={{ width: `calc(88% * ${fill})` }}
          />

          <div className="hidden grid-cols-1 gap-8 sm:grid-cols-2 md:grid md:grid-cols-4 md:gap-4">
            {MILESTONES.map((item, index) => {
              const on = fill >= (index + 0.2) / MILESTONES.length
              return (
                <div key={item.day} className="relative flex flex-col items-center text-center">
                  <span
                    className={`relative z-10 mb-4 inline-flex rounded-full border px-5 py-1.5 font-serif text-lg italic shadow-[0_8px_20px_rgba(18,34,50,0.04)] transition-colors duration-500 md:text-xl ${
                      on
                        ? 'border-[#e8d5a8] bg-[#F2F0EB] text-[#122232]'
                        : 'border-[#e8d5a8]/45 bg-white/85 text-[#122232]/45 backdrop-blur-[2px]'
                    }`}
                  >
                    {item.day}
                  </span>
                  <span
                    className={`mb-4 hidden h-2.5 w-2.5 rounded-full ring-4 ring-[#F6F3EC] md:block ${
                      on ? 'bg-[#c9a227]' : 'bg-[#e8d5a8]/75'
                    }`}
                  />
                  <p className="max-w-[12.5rem] text-sm leading-relaxed text-[#122232]/62">{item.copy}</p>
                </div>
              )
            })}
          </div>

          <ol className="relative mx-auto max-w-md md:hidden">
            <span
              aria-hidden
              className="absolute bottom-3 left-[1.15rem] top-3 w-px bg-[#e8d5a8]/55"
            />
            <span
              aria-hidden
              className="absolute left-[1.15rem] top-3 w-px bg-[#c9a227]"
              style={{ height: `calc((100% - 1.5rem) * ${fill})` }}
            />
            {MILESTONES.map((item, index) => {
              const on = fill >= (index + 0.18) / MILESTONES.length
              return (
                <li key={item.day} className="relative flex gap-4 pb-6 last:pb-0">
                  <span
                    className={`relative z-10 mt-1.5 h-2.5 w-2.5 shrink-0 rounded-full ring-4 ring-[#F6F3EC] ${
                      on ? 'bg-[#c9a227]' : 'bg-[#e8d5a8]'
                    }`}
                  />
                  <div>
                    <p
                      className={`font-serif text-[1.05rem] italic leading-none ${
                        on ? 'text-[#122232]' : 'text-[#122232]/45'
                      }`}
                    >
                      {item.day}
                    </p>
                    <p className="mt-2 text-sm leading-relaxed text-[#122232]/62">{item.copy}</p>
                  </div>
                </li>
              )
            })}
          </ol>
        </div>
      </div>
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-gradient-to-b from-transparent to-[#F7F4EE] md:hidden"
      />
    </section>
  )
}
