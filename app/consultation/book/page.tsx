'use client'

import { Suspense, useCallback, useEffect, useState } from 'react'
import { useSearchParams } from 'next/navigation'
import ThemedSelect from '@/components/consultation/ThemedSelect'
import BookingCalendar from '@/components/consultation/BookingCalendar'

interface SessionView {
  firstName: string
  packLabel: string
  sessionsAllowed: number
  sessionsUsed: number
  sessionsLeft: number
  phoneMasked: string
  intake: {
    goal: string
    age: number
    heightCm: number
    weightKg: number
    diet: string
    conditions: string
  } | null
  language: 'hindi' | 'english' | null
  upcoming: { start: number; dateLabel: string; timeLabel: string; sessionNumber: number } | null
  dates: { date: string; label: string }[]
  nutritionistNumber: string
}

interface SlotOption {
  start: number
  label: string
}

const GOALS = ['Weight loss', 'Better digestion / gut health', 'More energy', 'Blood sugar control', 'General wellness']
const DIETS = ['Vegetarian', 'Eggetarian', 'Non-vegetarian', 'Vegan']
const FEET = ['4', '5', '6', '7'].map((value) => ({ value, label: `${value} ft` }))
const INCHES = Array.from({ length: 12 }, (_, i) => ({ value: String(i), label: `${i} in` }))

function istDateOf(ms: number) {
  return new Date(ms + 330 * 60 * 1000).toISOString().slice(0, 10)
}

function cmToFeetInches(cm: number) {
  const totalInches = Math.round(cm / 2.54)
  return { feet: String(Math.floor(totalInches / 12)), inches: String(totalInches % 12) }
}

const card = 'rounded-2xl bg-white px-5 py-6 shadow-[0_10px_40px_rgba(0,0,0,0.08)] sm:px-8 sm:py-8'
const input =
  'w-full rounded-lg border border-gray-200 bg-white px-4 py-3 text-black placeholder:text-gray-400 focus:border-black focus:outline-none focus:ring-2 focus:ring-black'
const label = 'mb-1.5 block text-xs font-semibold uppercase tracking-wider text-gray-600'
const primaryButton =
  'w-full rounded-lg bg-black py-3.5 text-base font-semibold text-white transition-colors hover:bg-gray-800 disabled:cursor-not-allowed disabled:opacity-50'

async function api<T>(url: string, init?: RequestInit): Promise<T> {
  const response = await fetch(url, init)
  const body = await response.json().catch(() => ({}))
  if (!response.ok) throw new Error(body.error || 'Something went wrong. Please try again.')
  return body as T
}

function BookingFlow() {
  const token = useSearchParams().get('t') || ''
  const [session, setSession] = useState<SessionView | null>(null)
  const [loadError, setLoadError] = useState('')
  const [mode, setMode] = useState<'view' | 'book' | 'reschedule' | 'done'>('view')
  const [doneMessage, setDoneMessage] = useState('')

  // form
  const [language, setLanguage] = useState<'hindi' | 'english' | ''>('')
  const [goal, setGoal] = useState('')
  const [age, setAge] = useState('')
  const [heightUnit, setHeightUnit] = useState<'ftin' | 'cm'>('ftin')
  const [heightCmInput, setHeightCmInput] = useState('')
  const [feet, setFeet] = useState('')
  const [inches, setInches] = useState('')
  const [weight, setWeight] = useState('')
  const [diet, setDiet] = useState('')
  const [conditions, setConditions] = useState('')
  const [useOtherPhone, setUseOtherPhone] = useState(false)
  const [otherPhone, setOtherPhone] = useState('')

  // slots
  const [date, setDate] = useState('')
  const [slots, setSlots] = useState<SlotOption[] | null>(null)
  const [slotsLoading, setSlotsLoading] = useState(false)
  const [start, setStart] = useState<number | null>(null)

  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')

  const applySession = useCallback((data: SessionView) => {
    setSession(data)
    if (data.intake) {
      setGoal(data.intake.goal)
      setAge(String(data.intake.age))
      setHeightCmInput(String(data.intake.heightCm))
      const converted = cmToFeetInches(data.intake.heightCm)
      setFeet(converted.feet)
      setInches(converted.inches)
      setWeight(String(data.intake.weightKg))
      setDiet(data.intake.diet)
      setConditions(data.intake.conditions)
    }
    if (data.language) setLanguage(data.language)
  }, [])

  useEffect(() => {
    if (!token) {
      setLoadError('This booking link is not complete. Please open it again from WhatsApp.')
      return
    }
    api<SessionView>(`/api/consultation/session?t=${encodeURIComponent(token)}`)
      .then((data) => {
        applySession(data)
        setMode(data.upcoming || data.sessionsLeft === 0 ? 'view' : 'book')
      })
      .catch((e: Error) => setLoadError(e.message))
  }, [token, applySession])

  useEffect(() => {
    if (!date) return
    setSlots(null)
    setStart(null)
    setSlotsLoading(true)
    api<{ slots: SlotOption[] }>(
      `/api/consultation/slots?t=${encodeURIComponent(token)}&date=${encodeURIComponent(date)}`
    )
      .then((data) => setSlots(data.slots))
      .catch((e: Error) => {
        setSlots([])
        setError(e.message)
      })
      .finally(() => setSlotsLoading(false))
  }, [date, token])

  const height =
    heightUnit === 'cm'
      ? heightCmInput
      : feet && inches !== ''
        ? String(Math.round((Number(feet) * 12 + Number(inches)) * 2.54))
        : ''

  function switchHeightUnit(unit: 'ftin' | 'cm') {
    if (unit === heightUnit) return
    if (unit === 'cm' && height) setHeightCmInput(height)
    if (unit === 'ftin' && Number(heightCmInput) > 0) {
      const converted = cmToFeetInches(Number(heightCmInput))
      setFeet(converted.feet)
      setInches(converted.inches)
    }
    setHeightUnit(unit)
  }

  async function submit() {
    if (!start) return
    setError('')
    setSubmitting(true)
    try {
      const result = await api<SessionView & { rescheduled: boolean }>('/api/consultation/book', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          t: token,
          start,
          language,
          callPhone: useOtherPhone ? otherPhone : undefined,
          intake: { goal, age, heightCm: height, weightKg: weight, diet, conditions },
        }),
      })
      applySession(result)
      setDoneMessage(result.rescheduled ? 'Your consultation has been moved.' : 'Your consultation is booked.')
      setMode('done')
      setDate('')
      setSlots(null)
      setStart(null)
    } catch (e) {
      setError((e as Error).message)
      if (date) {
        // Refresh slots: the chosen one may have been taken.
        const current = date
        setDate('')
        setTimeout(() => setDate(current), 0)
      }
    } finally {
      setSubmitting(false)
    }
  }

  async function cancel() {
    if (!window.confirm('Cancel this consultation? You can book a new time later.')) return
    setError('')
    setSubmitting(true)
    try {
      const result = await api<SessionView>('/api/consultation/cancel', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ t: token }),
      })
      applySession(result)
      setMode(result.sessionsLeft > 0 ? 'book' : 'view')
    } catch (e) {
      setError((e as Error).message)
    } finally {
      setSubmitting(false)
    }
  }

  if (loadError) {
    return (
      <section className={card}>
        <h1 className="text-2xl font-bold text-black">We couldn&apos;t open your booking</h1>
        <p className="mt-3 text-gray-700">{loadError}</p>
        <p className="mt-3 text-gray-700">If this keeps happening, reply to our WhatsApp message and we will help you book.</p>
      </section>
    )
  }

  if (!session) {
    return (
      <section className={card}>
        <p className="text-center text-gray-600">Loading your booking…</p>
      </section>
    )
  }

  const firstBooking = mode === 'book' && !session.upcoming
  const formReady =
    !firstBooking ||
    (language && goal && age && height && weight && diet && (!useOtherPhone || /^\d{10}$/.test(otherPhone.replace(/\D/g, '').slice(-10))))

  return (
    <div className="space-y-5">
      <section className={card}>
        <p className="text-xs font-semibold uppercase tracking-wider text-gray-500">Nutritionist consultation</p>
        <h1 className="mt-2 text-2xl font-bold text-black sm:text-3xl">Hi {session.firstName}</h1>
        <p className="mt-2 text-gray-700">
          Your {session.packLabel} includes {session.sessionsAllowed} free{' '}
          {session.sessionsAllowed === 1 ? 'consultation' : 'consultations'} of 30 minutes on a WhatsApp video call.
        </p>
        <p className="mt-3 inline-block rounded-full bg-[#f4f5f7] px-3 py-1 text-sm font-medium text-black">
          {session.sessionsLeft} of {session.sessionsAllowed} left
        </p>
      </section>

      {mode === 'done' && session.upcoming && (
        <section className={card}>
          <p className="text-2xl">✅</p>
          <h2 className="mt-2 text-xl font-bold text-black">{doneMessage}</h2>
          <p className="mt-3 text-lg font-semibold text-black">
            {session.upcoming.dateLabel} at {session.upcoming.timeLabel}
          </p>
          <p className="mt-3 text-gray-700">
            Our nutritionist will video call you on WhatsApp from <strong>{session.nutritionistNumber}</strong>. Please
            save this number so you recognise the call. We have sent the details to you on WhatsApp.
          </p>
          <button type="button" className="mt-5 text-sm font-semibold underline" onClick={() => setMode('view')}>
            Change or cancel
          </button>
        </section>
      )}

      {mode === 'view' && session.upcoming && (
        <section className={card}>
          <p className="text-xs font-semibold uppercase tracking-wider text-gray-500">
            Your upcoming consultation · session {session.upcoming.sessionNumber}
          </p>
          <p className="mt-2 text-xl font-bold text-black">
            {session.upcoming.dateLabel} at {session.upcoming.timeLabel}
          </p>
          <p className="mt-2 text-gray-700">
            WhatsApp video call from <strong>{session.nutritionistNumber}</strong>.
          </p>
          <div className="mt-5 grid grid-cols-2 gap-3">
            <button
              type="button"
              className="rounded-lg border border-black py-3 font-semibold text-black hover:bg-gray-50 disabled:opacity-50"
              disabled={submitting}
              onClick={() => {
                setError('')
                setMode('reschedule')
                if (session.upcoming) setDate(istDateOf(session.upcoming.start))
              }}
            >
              Reschedule
            </button>
            <button
              type="button"
              className="rounded-lg border border-gray-300 py-3 font-semibold text-gray-700 hover:bg-gray-50 disabled:opacity-50"
              disabled={submitting}
              onClick={cancel}
            >
              Cancel
            </button>
          </div>
        </section>
      )}

      {mode === 'view' && !session.upcoming && session.sessionsLeft === 0 && (
        <section className={card}>
          <h2 className="text-xl font-bold text-black">All consultations used</h2>
          <p className="mt-2 text-gray-700">
            You have used all the consultations included with your order. For more help, reply to our WhatsApp message.
          </p>
        </section>
      )}

      {mode === 'view' && !session.upcoming && session.sessionsLeft > 0 && (
        <section className={card}>
          <button type="button" className={primaryButton} onClick={() => setMode('book')}>
            Book my next consultation
          </button>
        </section>
      )}

      {firstBooking && (
        <section className={card}>
          <h2 className="text-lg font-bold text-black">1. About you</h2>
          <p className="mt-1 text-sm text-gray-600">This helps the nutritionist prepare for your call.</p>

          <div className="mt-5 space-y-4">
            <div>
              <span className={label}>Language for the call</span>
              <div className="grid grid-cols-2 gap-3">
                {(['hindi', 'english'] as const).map((value) => (
                  <button
                    key={value}
                    type="button"
                    onClick={() => setLanguage(value)}
                    className={`rounded-lg border py-3 font-semibold ${
                      language === value ? 'border-black bg-black text-white' : 'border-gray-200 text-black'
                    }`}
                  >
                    {value === 'hindi' ? 'हिंदी Hindi' : 'English'}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className={label} htmlFor="goal">Main goal</label>
              <ThemedSelect id="goal" value={goal} options={GOALS} onChange={setGoal} />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className={label} htmlFor="age">Age</label>
                <input id="age" className={input} inputMode="numeric" value={age} onChange={(e) => setAge(e.target.value)} placeholder="30" />
              </div>
              <div>
                <label className={label} htmlFor="weight">Weight (kg)</label>
                <input id="weight" className={input} inputMode="decimal" value={weight} onChange={(e) => setWeight(e.target.value)} placeholder="70" />
              </div>
            </div>

            <div>
              <div className="mb-1.5 flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wider text-gray-600">Height</span>
                <div className="flex rounded-full bg-[#f4f5f7] p-0.5 text-xs font-semibold" role="group" aria-label="Height unit">
                  {(['ftin', 'cm'] as const).map((unit) => (
                    <button
                      key={unit}
                      type="button"
                      onClick={() => switchHeightUnit(unit)}
                      aria-pressed={heightUnit === unit}
                      className={`rounded-full px-3 py-1 ${heightUnit === unit ? 'bg-black text-white' : 'text-gray-600'}`}
                    >
                      {unit === 'ftin' ? 'ft / in' : 'cm'}
                    </button>
                  ))}
                </div>
              </div>
              {heightUnit === 'ftin' ? (
                <div className="grid grid-cols-2 gap-3">
                  <ThemedSelect value={feet} options={FEET} onChange={setFeet} placeholder="Feet" ariaLabel="Height in feet" />
                  <ThemedSelect value={inches} options={INCHES} onChange={setInches} placeholder="Inches" ariaLabel="Height inches" />
                </div>
              ) : (
                <input
                  className={input}
                  inputMode="numeric"
                  value={heightCmInput}
                  onChange={(e) => setHeightCmInput(e.target.value)}
                  placeholder="165"
                  aria-label="Height in cm"
                />
              )}
              {heightUnit === 'ftin' && height && <p className="mt-1.5 text-xs text-gray-500">= {height} cm</p>}
            </div>

            <div>
              <label className={label} htmlFor="diet">Diet</label>
              <ThemedSelect id="diet" value={diet} options={DIETS} onChange={setDiet} />
            </div>

            <div>
              <label className={label} htmlFor="conditions">Health conditions or medicines (optional)</label>
              <textarea
                id="conditions"
                className={input}
                rows={2}
                value={conditions}
                onChange={(e) => setConditions(e.target.value)}
                placeholder="For example: thyroid, diabetes, PCOS"
              />
            </div>

            <div>
              <span className={label}>WhatsApp number for the video call</span>
              <label className="flex items-center gap-2 text-sm text-black">
                <input type="radio" checked={!useOtherPhone} onChange={() => setUseOtherPhone(false)} />
                Number on my order ({session.phoneMasked})
              </label>
              <label className="mt-2 flex items-center gap-2 text-sm text-black">
                <input type="radio" checked={useOtherPhone} onChange={() => setUseOtherPhone(true)} />
                A different number
              </label>
              {useOtherPhone && (
                <input
                  className={`${input} mt-2`}
                  inputMode="tel"
                  placeholder="10-digit mobile number"
                  value={otherPhone}
                  onChange={(e) => setOtherPhone(e.target.value)}
                />
              )}
            </div>
          </div>
        </section>
      )}

      {(mode === 'book' || mode === 'reschedule') && (
        <section className={card}>
          <h2 className="text-lg font-bold text-black">
            {mode === 'reschedule' ? 'Pick a new time' : firstBooking ? '2. Pick a time' : 'Pick a time'}
          </h2>
          <p className="mt-1 text-sm text-gray-600">Monday to Saturday, 12 PM – 8 PM (India time). Each call is 30 minutes.</p>

          {mode === 'reschedule' && session.upcoming && (
            <div className="mt-4 flex items-center gap-3 rounded-lg bg-[#f4f5f7] px-4 py-3">
              <span className="inline-block h-3.5 w-3.5 shrink-0 rounded-full ring-2 ring-black ring-offset-1" aria-hidden="true" />
              <p className="text-sm text-black">
                Currently booked: <strong>{session.upcoming.dateLabel} at {session.upcoming.timeLabel}</strong>
              </p>
            </div>
          )}

          <div className="mt-4">
            <BookingCalendar
              marked={mode === 'reschedule' && session.upcoming ? istDateOf(session.upcoming.start) : undefined}
              available={session.dates.map((item) => item.date)}
              value={date}
              onChange={(next) => {
                setError('')
                setDate(next)
              }}
            />
          </div>

          {date && (
            <div className="mt-5">
              <p className="mb-2 text-sm font-semibold text-black">
                {session.dates.find((item) => item.date === date)?.label}
              </p>
              {slotsLoading && <p className="text-sm text-gray-600">Checking free times…</p>}
              {(() => {
                const current =
                  mode === 'reschedule' && session.upcoming && istDateOf(session.upcoming.start) === date
                    ? { start: session.upcoming.start, label: session.upcoming.timeLabel }
                    : null
                const list = slots
                  ? [...slots.map((slot) => ({ ...slot, current: false })), ...(current ? [{ ...current, current: true }] : [])].sort(
                      (a, b) => a.start - b.start
                    )
                  : []
                if (!slots || slotsLoading) return null
                if (!slots.length && !current) {
                  return <p className="text-sm text-gray-600">No free times on this day. Please pick another day.</p>
                }
                return (
                  <>
                    <div className="grid grid-cols-3 gap-2 sm:grid-cols-4">
                      {list.map((slot) =>
                        slot.current ? (
                          <div
                            key={`current-${slot.start}`}
                            className="flex flex-col items-center justify-center rounded-lg border-2 border-dashed border-black py-1.5 text-sm font-semibold text-black"
                            aria-label={`${slot.label}, your current booking`}
                          >
                            {slot.label}
                            <span className="text-[10px] font-semibold uppercase tracking-wider text-gray-500">Current</span>
                          </div>
                        ) : (
                          <button
                            key={slot.start}
                            type="button"
                            onClick={() => setStart(slot.start)}
                            className={`rounded-lg border py-2.5 text-sm font-semibold ${
                              start === slot.start ? 'border-black bg-black text-white' : 'border-gray-200 text-black'
                            }`}
                          >
                            {slot.label}
                          </button>
                        )
                      )}
                    </div>
                    {!slots.length && (
                      <p className="mt-2 text-sm text-gray-600">No other free times on this day. Please pick another day.</p>
                    )}
                  </>
                )
              })()}
            </div>
          )}

          {error && (
            <p className="mt-4 rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700" role="alert">
              {error}
            </p>
          )}

          <button type="button" className={`${primaryButton} mt-5`} disabled={!start || !formReady || submitting} onClick={submit}>
            {submitting ? 'Saving…' : mode === 'reschedule' ? 'Move my consultation' : 'Confirm booking'}
          </button>
          {mode === 'reschedule' && (
            <button type="button" className="mt-3 w-full text-sm font-semibold underline" onClick={() => setMode('view')}>
              Keep my current time
            </button>
          )}
        </section>
      )}

      {mode === 'view' && error && (
        <p className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700" role="alert">
          {error}
        </p>
      )}
    </div>
  )
}

export default function ConsultationBookPage() {
  return (
    <div className="min-h-screen bg-[#f4f5f7] pt-28 pb-16">
      <div className="mx-auto max-w-lg px-4 sm:px-6">
        <Suspense fallback={<p className="text-center text-gray-600">Loading…</p>}>
          <BookingFlow />
        </Suspense>
      </div>
    </div>
  )
}
