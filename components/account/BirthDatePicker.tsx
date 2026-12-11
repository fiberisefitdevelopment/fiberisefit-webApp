'use client'

import { useEffect, useMemo, useRef, useState } from 'react'
import { CalendarDays, ChevronLeft, ChevronRight } from 'lucide-react'

const WEEKDAYS = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa']
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

function pad(n: number) {
  return String(n).padStart(2, '0')
}

function toKey(date: Date) {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`
}

function parseKey(key: string) {
  const [y, m, d] = key.split('-').map(Number)
  if (!y || !m || !d) return null
  return new Date(y, m - 1, d)
}

function formatLabel(key: string) {
  const date = parseKey(key)
  if (!date) return ''
  return date.toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  })
}

export function BirthDatePicker({
  id,
  value,
  onChange,
}: {
  id?: string
  value: string
  onChange: (value: string) => void
}) {
  const today = useMemo(() => {
    const now = new Date()
    return new Date(now.getFullYear(), now.getMonth(), now.getDate())
  }, [])
  const minYear = today.getFullYear() - 100
  const maxYear = today.getFullYear() - 13

  const initial = parseKey(value) || new Date(maxYear, 0, 1)
  const [open, setOpen] = useState(false)
  const [view, setView] = useState<'days' | 'months' | 'years'>('days')
  const [cursor, setCursor] = useState(new Date(initial.getFullYear(), initial.getMonth(), 1))
  const rootRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!open) return
    const selected = parseKey(value)
    setView('days')
    setCursor(
      selected
        ? new Date(selected.getFullYear(), selected.getMonth(), 1)
        : new Date(maxYear, 0, 1)
    )
  }, [open, value, maxYear])

  useEffect(() => {
    if (!open) return
    const onPointer = (event: MouseEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false)
    }
    document.addEventListener('mousedown', onPointer)
    return () => document.removeEventListener('mousedown', onPointer)
  }, [open])

  const days = useMemo(() => {
    const first = new Date(cursor.getFullYear(), cursor.getMonth(), 1)
    const startOffset = first.getDay()
    const gridStart = new Date(first)
    gridStart.setDate(first.getDate() - startOffset)
    return Array.from({ length: 42 }, (_, i) => {
      const date = new Date(gridStart)
      date.setDate(gridStart.getDate() + i)
      return date
    })
  }, [cursor])

  const years = useMemo(() => {
    const start = Math.floor(cursor.getFullYear() / 12) * 12
    return Array.from({ length: 12 }, (_, i) => start + i)
  }, [cursor])

  const isDisabled = (date: Date) => date > today || date.getFullYear() < minYear

  return (
    <div ref={rootRef} className="relative">
      <button
        id={id}
        type="button"
        onClick={() => setOpen((current) => !current)}
        aria-haspopup="dialog"
        aria-expanded={open}
        className="flex w-full items-center justify-between rounded-2xl border border-[#E4E0D6] bg-[#FAF8F3] px-4 py-3 text-left outline-none focus:border-[#111111]"
      >
        <span className={value ? 'text-[#171717]' : 'text-[#B4AEA6]'}>
          {value ? formatLabel(value) : 'Select date of birth'}
        </span>
        <CalendarDays className="h-4 w-4 shrink-0 text-[#8A8A8A]" />
      </button>

      {open && (
        <div className="absolute z-30 mt-1.5 w-full min-w-[288px] rounded-2xl border border-[#E4E0D6] bg-white p-3 shadow-[0_16px_40px_-18px_rgba(15,28,33,0.35)]">
          <div className="mb-3 flex items-center justify-between">
            <button
              type="button"
              onClick={() =>
                setCursor((current) =>
                  view === 'years'
                    ? new Date(current.getFullYear() - 12, 0, 1)
                    : view === 'months'
                      ? new Date(current.getFullYear() - 1, 0, 1)
                      : new Date(current.getFullYear(), current.getMonth() - 1, 1)
                )
              }
              className="rounded-full p-1.5 text-[#4A4A4A] hover:bg-[#F6F6F6]"
              aria-label="Previous"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => setView((current) => (current === 'days' ? 'months' : current === 'months' ? 'years' : 'days'))}
              className="rounded-full px-2 py-1 text-sm font-semibold text-[#111111] hover:bg-[#F6F6F6]"
            >
              {view === 'years'
                ? `${years[0]} – ${years[years.length - 1]}`
                : view === 'months'
                  ? String(cursor.getFullYear())
                  : cursor.toLocaleDateString('en-IN', { month: 'long', year: 'numeric' })}
            </button>
            <button
              type="button"
              onClick={() =>
                setCursor((current) =>
                  view === 'years'
                    ? new Date(current.getFullYear() + 12, 0, 1)
                    : view === 'months'
                      ? new Date(current.getFullYear() + 1, 0, 1)
                      : new Date(current.getFullYear(), current.getMonth() + 1, 1)
                )
              }
              className="rounded-full p-1.5 text-[#4A4A4A] hover:bg-[#F6F6F6]"
              aria-label="Next"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>

          {view === 'years' ? (
            <div className="grid grid-cols-3 gap-1.5">
              {years.map((year) => {
                const disabled = year < minYear || year > maxYear
                const selected = value && parseKey(value)?.getFullYear() === year
                return (
                  <button
                    key={year}
                    type="button"
                    disabled={disabled}
                    onClick={() => {
                      setCursor(new Date(year, cursor.getMonth(), 1))
                      setView('months')
                    }}
                    className={`rounded-xl py-2.5 text-sm ${
                      selected
                        ? 'bg-[#111111] font-medium text-white'
                        : disabled
                          ? 'cursor-not-allowed text-[#D4D0C8]'
                          : 'text-[#171717] hover:bg-[#F6F6F6]'
                    }`}
                  >
                    {year}
                  </button>
                )
              })}
            </div>
          ) : view === 'months' ? (
            <div className="grid grid-cols-3 gap-1.5">
              {MONTHS.map((label, index) => {
                const selected = value && parseKey(value)?.getFullYear() === cursor.getFullYear() && parseKey(value)?.getMonth() === index
                return (
                  <button
                    key={label}
                    type="button"
                    onClick={() => {
                      setCursor(new Date(cursor.getFullYear(), index, 1))
                      setView('days')
                    }}
                    className={`rounded-xl py-2.5 text-sm ${
                      selected ? 'bg-[#111111] font-medium text-white' : 'text-[#171717] hover:bg-[#F6F6F6]'
                    }`}
                  >
                    {label}
                  </button>
                )
              })}
            </div>
          ) : (
            <>
              <div className="mb-1 grid grid-cols-7 text-center text-[11px] font-medium text-[#8A8A8A]">
                {WEEKDAYS.map((day) => (
                  <span key={day} className="py-1">
                    {day}
                  </span>
                ))}
              </div>
              <div className="grid grid-cols-7 gap-0.5">
                {days.map((date) => {
                  const key = toKey(date)
                  const inMonth = date.getMonth() === cursor.getMonth()
                  const selected = value === key
                  const disabled = isDisabled(date)
                  const isToday = toKey(today) === key
                  return (
                    <button
                      key={key}
                      type="button"
                      disabled={disabled}
                      onClick={() => {
                        onChange(key)
                        setOpen(false)
                      }}
                      className={`h-9 rounded-full text-sm ${
                        selected
                          ? 'bg-[#111111] font-medium text-white'
                          : disabled
                            ? 'cursor-not-allowed text-[#E4E0D6]'
                            : inMonth
                              ? isToday
                                ? 'font-medium text-[#111111] ring-1 ring-[#111111]/20 hover:bg-[#F6F6F6]'
                                : 'text-[#171717] hover:bg-[#F6F6F6]'
                              : 'text-[#C9C4B8] hover:bg-[#F6F6F6]'
                      }`}
                    >
                      {date.getDate()}
                    </button>
                  )
                })}
              </div>
            </>
          )}

          <div className="mt-3 flex items-center justify-between">
            <button
              type="button"
              onClick={() => {
                onChange('')
                setOpen(false)
              }}
              className="text-xs font-medium text-[#8A8A8A] hover:text-[#111111]"
            >
              Clear
            </button>
            <button
              type="button"
              onClick={() => setView('years')}
              className="text-xs font-medium text-[#111111]"
            >
              Jump to year
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
