'use client'

import { useEffect, useRef } from 'react'
import Image from 'next/image'
import Link from 'next/link'

type ImageTextSectionProps = {
  showLearnScienceCta?: boolean
}

const DNA_SRC = '/WhatsApp Image 2026-01-08 at 11.09.54.jpeg'

export default function ImageTextSection({ showLearnScienceCta = true }: ImageTextSectionProps) {
  const trackRef = useRef<HTMLElement>(null)
  const leftRef = useRef<HTMLDivElement>(null)
  const rightRef = useRef<HTMLDivElement>(null)
  const copyRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const track = trackRef.current
    const left = leftRef.current
    const right = rightRef.current
    const copy = copyRef.current
    if (!track || !left || !right || !copy) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

    let raf = 0
    const update = () => {
      const rect = track.getBoundingClientRect()
      const span = Math.max(rect.height - window.innerHeight, 1)
      const progress = Math.min(1, Math.max(0, -rect.top / span))
      const ease = progress * progress * (3 - 2 * progress)
      const slide = (1 - ease) * 72
      const drift = (ease - 0.5) * 48
      left.style.transform = `translate3d(${-slide}px, ${drift}px, 0)`
      right.style.transform = `translate3d(${slide}px, ${-drift}px, 0)`
    }

    const onScroll = () => {
      cancelAnimationFrame(raf)
      raf = requestAnimationFrame(update)
    }

    update()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
    }
  }, [])

  return (
    <section ref={trackRef} className="relative w-full bg-white">
      <div className="relative md:h-[165vh]">
        <div className="relative overflow-hidden bg-white md:sticky md:top-0 md:flex md:h-[100svh] md:items-center md:justify-center">
          <div
            aria-hidden
            className="pointer-events-none absolute inset-x-0 top-0 z-20 h-20 bg-gradient-to-b from-white to-transparent md:h-28"
          />
          <div
            aria-hidden
            className="pointer-events-none absolute inset-x-0 bottom-0 z-[5] h-24 bg-gradient-to-t from-[#F6F3EC] to-transparent md:h-32"
          />

          <div
            ref={leftRef}
            className="pointer-events-none absolute inset-y-[-12%] left-0 hidden w-[42%] will-change-transform md:block"
            style={{
              maskImage: 'linear-gradient(to right, #000 0%, #000 42%, transparent 88%)',
              WebkitMaskImage: 'linear-gradient(to right, #000 0%, #000 42%, transparent 88%)',
            }}
          >
            <Image src={DNA_SRC} alt="" fill quality={90} className="object-cover object-left" sizes="42vw" />
          </div>
          <div
            ref={rightRef}
            className="pointer-events-none absolute inset-y-[-12%] right-0 hidden w-[42%] will-change-transform md:block"
            style={{
              maskImage: 'linear-gradient(to left, #000 0%, #000 42%, transparent 88%)',
              WebkitMaskImage: 'linear-gradient(to left, #000 0%, #000 42%, transparent 88%)',
            }}
          >
            <Image
              src={DNA_SRC}
              alt=""
              fill
              quality={90}
              className="object-cover object-left -scale-x-100"
              sizes="42vw"
            />
          </div>

          <div
            aria-hidden
            className="pointer-events-none absolute inset-x-0 top-0 h-[19rem] overflow-hidden md:hidden"
          >
            <div
              className="absolute inset-[-10%]"
              style={{
                maskImage:
                  'radial-gradient(ellipse 88% 70% at 50% 42%, #000 0%, #000 22%, transparent 70%)',
                WebkitMaskImage:
                  'radial-gradient(ellipse 88% 70% at 50% 42%, #000 0%, #000 22%, transparent 70%)',
              }}
            >
              <Image
                src={DNA_SRC}
                alt=""
                fill
                quality={90}
                className="object-cover object-[center_40%] opacity-70"
                sizes="100vw"
              />
            </div>
            <div className="absolute inset-0 bg-gradient-to-b from-white via-white/25 to-white" />
            <div className="absolute inset-0 bg-gradient-to-r from-white/90 via-transparent to-white/90" />
          </div>

          <div
            ref={copyRef}
            className="relative z-10 mx-auto flex w-full max-w-2xl flex-col items-center px-5 pb-16 pt-20 text-center md:px-6 md:pb-20 md:pt-0"
          >
            <p className="text-[10px] font-semibold uppercase tracking-[0.28em] text-[#8a7a62] md:text-xs">
              Patented Formula
            </p>
            <h2 className="mt-3 font-serif text-[2.15rem] font-medium tracking-tight text-[#b8860b] md:mt-4 md:text-5xl lg:text-[3.5rem]">
              LEAN-X
              <sup className="ml-0.5 text-[0.4em] font-semibold">®</sup>
            </h2>
            <p className="mt-2 max-w-xs font-serif text-[1.05rem] italic leading-snug text-[#3A2E18] md:mt-3 md:max-w-none md:text-xl">
              A New Class of Metabolic Intelligence
            </p>
            <p className="mt-5 max-w-md text-[13px] leading-relaxed text-[#122232]/65 md:mt-6 md:max-w-lg md:text-[15px] md:leading-[1.85]">
              LEAN-X<sup className="text-[0.65em]">®</sup> is not an ingredient. It is a breakthrough
              architecture — engineered at the intersection of metabolic science, neuro-energy
              regulation, and gut intelligence. Built on years of clinical research and advanced
              formulation science, LEAN-X<sup className="text-[0.65em]">®</sup> represents a
              category-defining evolution in weight and energy management — one that has never
              existed before.
            </p>
            {showLearnScienceCta ? (
              <Link
                href="/science"
                className="relative z-20 mt-7 inline-flex items-center gap-2 rounded-full bg-[#122232] px-7 py-3.5 text-[13px] font-semibold tracking-wide text-white shadow-[0_8px_24px_rgba(18,34,50,0.18)] transition-colors hover:bg-[#1b2f44] md:mt-8"
              >
                Learn the Science
                <span aria-hidden>→</span>
              </Link>
            ) : null}
          </div>
        </div>
      </div>
    </section>
  )
}
