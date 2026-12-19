'use client'

import { useMemo, useState } from 'react'

// Month calendar. Only the dates in `available` ("YYYY-MM-DD", IST) can be picked.

interface BookingCalendarProps {
  available: string[]
  value: string
  onChange: (date: string) => void
  /** Date of the customer's current booking, outlined (used when rescheduling). */
  marked?: string
}

const WEEKDAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']

function monthKey(date: string) {
  return date.slice(0, 7) // YYYY-MM
}

function shiftMonth(key: string, delta: number) {
  const [year, month] = key.split('-').map(Number)
  const d = new Date(Date.UTC(year, month - 1 + delta, 1))
  return `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, '0')}`
}

function todayIst() {
  return new Date(Date.now() + 330 * 60 * 1000).toISOString().slice(0, 10)
}

export default function BookingCalendar({ available, value, onChange, marked }: BookingCalendarProps) {
  const enabled = useMemo(() => new Set(available), [available])
  const firstMonth = available.length ? monthKey(available[0]) : monthKey(todayIst())
  const lastMonth = available.length ? monthKey(available[available.length - 1]) : firstMonth
  const [month, setMonth] = useState(value ? monthKey(value) : firstMonth)
  const today = todayIst()

  const [year, monthNumber] = month.split('-').map(Number)
  const daysInMonth = new Date(Date.UTC(year, monthNumber, 0)).getUTCDate()
  const leadingBlanks = (new Date(Date.UTC(year, monthNumber - 1, 1)).getUTCDay() + 6) % 7 // Monday first
  const title = new Date(Date.UTC(year, monthNumber - 1, 1)).toLocaleDateString('en-IN', {
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  })

  const cells: (string | null)[] = [
    ...Array.from({ length: leadingBlanks }, () => null),
    ...Array.from({ length: daysInMonth }, (_, i) => `${month}-${String(i + 1).padStart(2, '0')}`),
  ]

  const canPrev = month > firstMonth
  const canNext = month < lastMonth

  return (
    <div className="rounded-xl border border-gray-200 p-3 sm:p-4">
      <div className="mb-3 flex items-center justify-between">
        <button
          type="button"
          aria-label="Previous month"
          disabled={!canPrev}
          onClick={() => setMonth(shiftMonth(month, -1))}
          className="flex h-9 w-9 items-center justify-center rounded-full text-black hover:bg-[#f4f5f7] disabled:cursor-not-allowed disabled:opacity-25"
        >
          <svg className="h-4 w-4" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
            <path d="M12.5 5 7.5 10l5 5" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </button>
        <p className="text-base font-bold text-black">{title}</p>
        <button
          type="button"
          aria-label="Next month"
          disabled={!canNext}
          onClick={() => setMonth(shiftMonth(month, 1))}
          className="flex h-9 w-9 items-center justify-center rounded-full text-black hover:bg-[#f4f5f7] disabled:cursor-not-allowed disabled:opacity-25"
        >
          <svg className="h-4 w-4" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
            <path d="M7.5 5l5 5-5 5" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </button>
      </div>

      <div className="grid grid-cols-7 gap-1 text-center">
        {WEEKDAYS.map((day) => (
          <div key={day} className="pb-1 text-[11px] font-semibold uppercase tracking-wider text-gray-500">
            {day}
          </div>
        ))}
        {cells.map((date, index) => {
          if (!date) return <div key={`blank-${index}`} />
          const isEnabled = enabled.has(date)
          const isSelected = date === value
          const isToday = date === today
          const isMarked = date === marked
          return (
            <button
              key={date}
              type="button"
              disabled={!isEnabled}
              onClick={() => onChange(date)}
              aria-pressed={isSelected}
              aria-label={new Date(`${date}T00:00:00Z`).toLocaleDateString('en-IN', {
                weekday: 'long',
                day: 'numeric',
                month: 'long',
                timeZone: 'UTC',
              })}
              className={`relative mx-auto flex aspect-square w-full max-w-[44px] items-center justify-center rounded-full text-sm transition-colors ${
                isMarked ? 'ring-2 ring-black ring-offset-2' : ''
              } ${
                isSelected
                  ? 'bg-black font-bold text-white'
                  : isMarked
                    ? 'font-bold text-black hover:bg-[#f4f5f7]'
                    : isEnabled
                    ? 'font-semibold text-black hover:bg-[#f4f5f7]'
                    : 'cursor-not-allowed text-gray-300'
              }`}
            >
              {Number(date.slice(8))}
              {isToday && !isSelected && (
                <span className="absolute bottom-1 h-1 w-1 rounded-full bg-black" aria-hidden="true" />
              )}
            </button>
          )
        })}
      </div>

      {marked && (
        <p className="mt-3 flex items-center justify-center gap-2 text-xs text-black">
          <span className="inline-block h-3.5 w-3.5 rounded-full ring-2 ring-black ring-offset-1" aria-hidden="true" />
          Your current booking
        </p>
      )}
      <p className="mt-2 text-center text-xs text-gray-500">Sundays closed · bookings up to 30 days ahead</p>
    </div>
  )
}
