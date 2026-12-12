'use client'

import { useEffect, useState } from 'react'
import { onCelebrateCombo, type ComboCelebration } from '@/lib/combo-celebration'

const SHOW_MS = 2800

export default function ComboAppliedCelebration() {
  const [playId, setPlayId] = useState(0)
  const [offer, setOffer] = useState<ComboCelebration | null>(null)

  useEffect(
    () =>
      onCelebrateCombo((next) => {
        setOffer(next)
        setPlayId((id) => id + 1)
      }),
    []
  )

  useEffect(() => {
    if (!playId) return
    const timer = window.setTimeout(() => setPlayId(0), SHOW_MS)
    return () => window.clearTimeout(timer)
  }, [playId])

  if (!playId) return null

  return (
    <div
      className="fixed inset-0 z-[220] flex items-center justify-center px-6"
      role="status"
      aria-live="polite"
      onClick={() => setPlayId(0)}
    >
      <div className="absolute inset-0 bg-[#0b1f16]/45 backdrop-blur-[3px]" />
      <div className="relative flex w-full max-w-xs flex-col items-center text-center">
        <img
          key={playId}
          src="/animations/celebrate.gif"
          alt=""
          width={220}
          height={220}
          className="h-44 w-44 object-contain drop-shadow-lg sm:h-52 sm:w-52"
        />
        <div className="animate-combo-pop -mt-2 rounded-3xl border border-white/70 bg-white px-6 py-4 shadow-[0_24px_60px_rgba(24,114,84,0.28)]">
          <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#187254]">
            Coupon applied
          </p>
          <p className="mt-1 font-serif text-2xl font-semibold tracking-tight text-[#171717]">
            {offer?.code}
          </p>
          <p className="mt-1 text-sm text-[#5c5c5c]">{offer?.detail}</p>
        </div>
      </div>
    </div>
  )
}
