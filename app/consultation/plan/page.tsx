'use client'

import { Suspense, useEffect, useState } from 'react'
import { useSearchParams } from 'next/navigation'
import { PLAN_SECTIONS, PlanData } from '@/lib/consultation/plan-sections'

interface PlanEntry { sessionNumber: number; dateLabel: string; plan: string; data: PlanData | null; sentAt: number }
interface PlanView { firstName: string; packLabel: string; plans: PlanEntry[] }

const card = 'rounded-2xl bg-white px-5 py-6 shadow-[0_10px_40px_rgba(0,0,0,0.08)] sm:px-8 sm:py-8 print:shadow-none print:px-0 print:py-2'

// Printing hides the site's header and footer so "Download PDF" saves only the plan.
const PRINT_CSS = `@media print {
  header, nav, footer, .no-print { display: none !important; }
  body { background: #fff !important; }
  .plan-row { break-inside: avoid; }
}`

const MEALS = PLAN_SECTIONS.filter((s) => s.group === 'meals')
const GUIDES = PLAN_SECTIONS.filter((s) => s.group === 'guidelines' && s.key !== 'advice')

const GUIDE_ICON: Record<string, string> = { fyber: '🌾', water: '💧', avoid: '🚫', activity: '🚶' }
const MEAL_ICON: Record<string, string> = {
  earlyMorning: '🌅', breakfast: '🥣', midMorning: '🍎', lunch: '🍛', evening: '🍵', dinner: '🥗', bedtime: '🌙',
}

function StructuredPlan({ data }: { data: PlanData }) {
  const meals = MEALS.filter((s) => data[s.key])
  const guides = GUIDES.filter((s) => data[s.key])
  return (
    <div className="space-y-7">
      {meals.length > 0 && (
        <section>
          <h2 className="text-xs font-semibold uppercase tracking-wider text-gray-500">Your daily meals</h2>
          <ol className="mt-3 divide-y divide-gray-100 rounded-xl border border-gray-200">
            {meals.map((s) => (
              <li key={s.key} className="plan-row flex gap-3 px-4 py-3.5 sm:gap-4">
                <span className="mt-0.5 text-xl leading-none" aria-hidden="true">{MEAL_ICON[s.key]}</span>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-baseline gap-x-2">
                    <span className="font-semibold text-black">{s.label}</span>
                    {s.time && s.time !== 'Optional' && <span className="text-xs text-gray-500">{s.time}</span>}
                  </div>
                  <p className="mt-0.5 whitespace-pre-wrap break-words text-[15px] leading-relaxed text-gray-800">{data[s.key]}</p>
                </div>
              </li>
            ))}
          </ol>
        </section>
      )}

      {guides.length > 0 && (
        <section>
          <h2 className="text-xs font-semibold uppercase tracking-wider text-gray-500">Daily guidelines</h2>
          <div className="mt-3 grid gap-3 sm:grid-cols-2">
            {guides.map((s) => (
              <div key={s.key} className="plan-row rounded-xl bg-[#f4f5f7] px-4 py-3.5">
                <div className="flex items-center gap-2 font-semibold text-black">
                  <span aria-hidden="true">{GUIDE_ICON[s.key]}</span> {s.label}
                </div>
                <p className="mt-1 whitespace-pre-wrap break-words text-sm leading-relaxed text-gray-800">{data[s.key]}</p>
              </div>
            ))}
          </div>
        </section>
      )}

      {data.advice && (
        <section className="plan-row rounded-xl border-l-4 border-black bg-white px-4 py-3.5 ring-1 ring-gray-200">
          <h2 className="font-semibold text-black">A note from your nutritionist</h2>
          <p className="mt-1 whitespace-pre-wrap break-words text-[15px] leading-relaxed text-gray-800">{data.advice}</p>
        </section>
      )}
    </div>
  )
}

function PlanBody({ entry }: { entry: PlanEntry }) {
  if (entry.data) return <StructuredPlan data={entry.data} />
  return <div className="whitespace-pre-wrap break-words text-[15px] leading-relaxed text-gray-900">{entry.plan}</div>
}

function PlanFlow() {
  const token = useSearchParams().get('t') || ''
  const [view, setView] = useState<PlanView | null>(null)
  const [error, setError] = useState('')

  useEffect(() => {
    if (!token) {
      setError('This link is not complete. Please open it again from WhatsApp.')
      return
    }
    fetch(`/api/consultation/plan?t=${encodeURIComponent(token)}`)
      .then(async (response) => {
        const body = await response.json().catch(() => ({}))
        if (!response.ok) throw new Error(body.error || 'Something went wrong.')
        return body as PlanView
      })
      .then(setView)
      .catch((e: Error) => setError(e.message))
  }, [token])

  if (error) {
    return (
      <section className={card}>
        <p className="text-center text-gray-700">{error}</p>
      </section>
    )
  }
  if (!view) return <p className="text-center text-gray-600">Loading your plan…</p>

  if (view.plans.length === 0) {
    return (
      <section className={card}>
        <h1 className="text-2xl font-bold text-black">Hi {view.firstName} 👋</h1>
        <p className="mt-3 text-gray-700">
          Your diet plan isn&apos;t ready yet. Our nutritionist will share it here after your consultation, and we&apos;ll
          send you the link on WhatsApp.
        </p>
      </section>
    )
  }

  const [latest, ...earlier] = view.plans

  return (
    <div className="space-y-5">
      <section className={card}>
        <div className="flex items-start justify-between gap-4 border-b border-gray-100 pb-5">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-gray-500">{view.packLabel}</p>
            <h1 className="mt-1 text-2xl font-bold text-black sm:text-3xl">{view.firstName}&apos;s diet plan</h1>
            <p className="mt-1 text-sm text-gray-600">
              From consultation {latest.sessionNumber} · {latest.dateLabel}
            </p>
          </div>
          <span className="hidden text-4xl sm:block" aria-hidden="true">🥗</span>
        </div>

        <div className="mt-6">
          <PlanBody entry={latest} />
        </div>

        <p className="mt-7 text-sm text-gray-600">
          Questions? Just reply to our WhatsApp message. We&apos;ll review your progress at your next consultation.
        </p>
        <button
          type="button"
          onClick={() => window.print()}
          className="no-print mt-5 w-full rounded-lg bg-black py-3.5 text-base font-semibold text-white transition-colors hover:bg-gray-800"
        >
          Download PDF
        </button>
      </section>

      {earlier.length > 0 && (
        <section className={`${card} no-print`}>
          <h2 className="text-lg font-bold text-black">Earlier plans</h2>
          <div className="mt-3 divide-y divide-gray-100">
            {earlier.map((p) => (
              <details key={p.sessionNumber} className="py-3">
                <summary className="cursor-pointer text-sm font-semibold text-black">
                  Consultation {p.sessionNumber} · {p.dateLabel}
                </summary>
                <div className="mt-4">
                  <PlanBody entry={p} />
                </div>
              </details>
            ))}
          </div>
        </section>
      )}
    </div>
  )
}

export default function ConsultationPlanPage() {
  return (
    <div className="min-h-screen bg-[#f4f5f7] pt-28 pb-16 print:bg-white print:pt-0">
      <style>{PRINT_CSS}</style>
      <div className="mx-auto max-w-2xl px-4 sm:px-6">
        <Suspense fallback={<p className="text-center text-gray-600">Loading…</p>}>
          <PlanFlow />
        </Suspense>
      </div>
    </div>
  )
}
